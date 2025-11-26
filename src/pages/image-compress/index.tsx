import { useState, useEffect } from "react";
import Dropzone from "../../components/Dropzone";
import Preview from "../../components/Preview";
import Configuration, { type ConfigState } from "../../components/Configuration";
import { useImageProcessing } from "../../hooks/useImageProcessing";

export default function ImageCompress() {
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [config, setConfig] = useState<ConfigState>({
        resize: {
            enabled: false,
            width: 0,
            height: 0,
            maintainAspectRatio: true,
            unsharpAmount: 0,
            unsharpRadius: 0.6,
            unsharpThreshold: 0,
        },
        compress: {
            enabled: true,
            quality: 0.8,
            mimeType: 'auto',
            checkOrientation: true,
            retainExif: false,
        },
    });

    const { processedFile, isProcessing, originalDimensions } = useImageProcessing(uploadedFile, config);

    // Initialize dimensions when file is loaded
    useEffect(() => {
        if (originalDimensions && !config.resize.width) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setConfig(prev => ({
                ...prev,
                resize: {
                    ...prev.resize,
                    width: originalDimensions.width,
                    height: originalDimensions.height,
                }
            }));
        }
    }, [originalDimensions, config.resize.width]);

    const handleExport = () => {
        if (!processedFile) return;
        
        const url = URL.createObjectURL(processedFile);
        const a = document.createElement('a');
        a.href = url;
        
        // Add suffix to filename
        const nameParts = processedFile.name.split('.');
        
        let ext = nameParts.pop();
        if (processedFile.type === 'image/webp') ext = 'webp';
        if (processedFile.type === 'image/jpeg') ext = 'jpg';
        if (processedFile.type === 'image/png') ext = 'png';

        const name = nameParts.join('.');
        a.download = `${name}-processed.${ext}`;
        
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <main className="min-h-screen bg-gray-950 text-white p-6 font-sans selection:bg-blue-500/30 overflow-hidden">
            <div className="max-w-7xl mx-auto h-[calc(100vh-3rem)] flex flex-col">
                <header className="mb-6 flex items-center justify-between shrink-0">
                    <div>
                        <h1 className="text-3xl font-bold bg-linear-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                            Image Utility
                        </h1>
                        <p className="text-gray-400 text-sm mt-1">Resize and compress images locally</p>
                    </div>
                    {uploadedFile && (
                        <button 
                            onClick={() => {
                                setUploadedFile(null);
                                setConfig(prev => ({ ...prev, resize: { ...prev.resize, width: 0, height: 0 } }));
                            }}
                            className="text-sm text-gray-400 hover:text-white transition-colors"
                        >
                            Start Over
                        </button>
                    )}
                </header>

                {!uploadedFile ? (
                    <div className="flex-1 flex items-center justify-center min-h-0">
                        <div className="w-full max-w-xl">
                            <Dropzone onFileSelect={setUploadedFile} />
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 h-full min-h-0">
                        <div className="lg:col-span-2 h-full min-h-0 overflow-hidden">
                            <Preview 
                                originalFile={uploadedFile} 
                                processedFile={processedFile}
                                isProcessing={isProcessing}
                            />
                        </div>
                        <div className="h-full min-h-0 overflow-hidden">
                            <Configuration 
                                config={config} 
                                onChange={setConfig}
                                onExport={handleExport}
                                originalDimensions={originalDimensions}
                                originalFile={uploadedFile}
                                processedFile={processedFile}
                            />
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}