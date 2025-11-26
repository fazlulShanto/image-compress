import { useState, useEffect, useCallback } from 'react';
import pica from 'pica';
import Compressor from 'compressorjs';
import UPNG from 'upng-js';
import { type ConfigState } from '../components/Configuration';

const picaInstance = pica();

export function useImageProcessing(
    file: File | null,
    config: ConfigState
) {
    const [processedFile, setProcessedFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [originalDimensions, setOriginalDimensions] = useState<{ width: number; height: number } | null>(null);

    // Get original dimensions when file changes
    useEffect(() => {
        if (file) {
            const img = new Image();
            img.onload = () => {
                setOriginalDimensions({ width: img.width, height: img.height });
                URL.revokeObjectURL(img.src);
            };
            img.src = URL.createObjectURL(file);
        } else {
            setOriginalDimensions(null);
            setProcessedFile(null);
        }
    }, [file]);

    const processImage = useCallback(async () => {
        if (!file) return;
        if (!config.resize.enabled && !config.compress.enabled) {
            setProcessedFile(file);
            return;
        }

        setIsProcessing(true);

        try {
            let currentFile = file;

            // 1. Resize if enabled
            if (config.resize.enabled) {
                const img = new Image();
                const canvas = document.createElement('canvas');
                
                await new Promise<void>((resolve, reject) => {
                    img.onload = () => resolve();
                    img.onerror = reject;
                    img.src = URL.createObjectURL(currentFile);
                });

                canvas.width = config.resize.width;
                canvas.height = config.resize.height;

                await picaInstance.resize(img, canvas, {
                    unsharpAmount: config.resize.unsharpAmount,
                    unsharpRadius: config.resize.unsharpRadius,
                    unsharpThreshold: config.resize.unsharpThreshold,
                });
                
                const blob = await picaInstance.toBlob(canvas, file.type, 0.9); // High quality intermediate
                currentFile = new File([blob], file.name, { type: file.type });
                
                URL.revokeObjectURL(img.src);
            }

            // 2. Compress if enabled
            if (config.compress.enabled) {
                // Check if target is PNG (either explicitly set or auto with PNG input)
                const isPng = config.compress.mimeType === 'image/png' || 
                             (config.compress.mimeType === 'auto' && currentFile.type === 'image/png');

                if (isPng) {
                    // Use UPNG for PNGs to get better compression (quantization)
                    const img = new Image();
                    await new Promise<void>((resolve, reject) => {
                        img.onload = () => resolve();
                        img.onerror = reject;
                        img.src = URL.createObjectURL(currentFile);
                    });

                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) throw new Error('Could not get canvas context');
                    
                    ctx.drawImage(img, 0, 0);
                    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                    
                    // 256 colors for 8-bit PNG (like TinyPNG)
                    // UPNG.encode expects array of ArrayBuffers (frames), width, height, colors
                    const pngBuffer = UPNG.encode([imageData.data.buffer], canvas.width, canvas.height, 256);
                    
                    currentFile = new File([pngBuffer], currentFile.name, { type: 'image/png' });
                    URL.revokeObjectURL(img.src);
                } else {
                    // Use CompressorJS for others (JPEG, WebP)
                    await new Promise<void>((resolve, reject) => {
                        new Compressor(currentFile, {
                            quality: config.compress.quality,
                            mimeType: config.compress.mimeType,
                            checkOrientation: config.compress.checkOrientation,
                            retainExif: config.compress.retainExif,
                            success(result) {
                                currentFile = result as File;
                                resolve();
                            },
                            error(err) {
                                reject(err);
                            },
                        });
                    });
                }
            }

            setProcessedFile(currentFile);
        } catch (error) {
            console.error('Processing failed:', error);
        } finally {
            setIsProcessing(false);
        }
    }, [file, config]);

    // Debounce processing
    useEffect(() => {
        const timer = setTimeout(() => {
            processImage();
        }, 500);

        return () => clearTimeout(timer);
    }, [processImage]);

    return {
        processedFile,
        isProcessing,
        originalDimensions
    };
}
