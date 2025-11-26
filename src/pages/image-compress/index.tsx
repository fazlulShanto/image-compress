import { useState, useEffect } from "react";
import Dropzone from "../../components/Dropzone";
import Preview from "../../components/Preview";
import Configuration, { type ConfigState } from "../../components/Configuration";
import { useImageProcessing } from "../../hooks/useImageProcessing";
import { formatSize } from "../../misc/utils";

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
        <main className="h-screen w-screen overflow-hidden bg-gray-950 text-white font-sans selection:bg-blue-500/30">
            {!uploadedFile ? (
                <div className="h-full flex flex-col justify-center">
                    <header className="h-fit p-3 flex items-center justify-between px-6 shrink-0 border-gray-800">
                        <div className="w-full text-center">
                            <h1 className="text-4xl h-20 font-bold bg-linear-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                                Image Resize & Compress
                            </h1>
                        </div>
                    </header>
                    <div className=" flex items-center justify-center p-6">
                        <div className="w-full max-w-xl">
                            <Dropzone onFileSelect={setUploadedFile} />
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex h-full">
                    {/* Left Panel - Header + Preview */}
                    <div className="flex-1 flex flex-col min-w-0 bg-gray-950/50">
                        <header className="h-16 flex items-center justify-between px-6 shrink-0 border-b border-gray-800 bg-gray-950">
                            <div>
                                <h1 className="text-xl font-bold bg-linear-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                                    Image Utility
                                </h1>
                            </div>
                            <div>
                                <span className="text-sm text-gray-100 max-w-[20char] whitespace-nowrap text-ellipsis">{uploadedFile.name}</span>
                                <span className="text-sm text-gray-100">( {formatSize(uploadedFile.size)} )</span>
                            </div>
                            <button 
                                onClick={() => {
                                    setUploadedFile(null);
                                    setConfig(prev => ({ ...prev, resize: { ...prev.resize, width: 0, height: 0 } }));
                                }}
                                className="text-sm text-gray-100 hover:text-white bg-gray-600 transition-colors px-3 py-1.5 rounded-md hover:bg-gray-800"
                            >
                                Start Over
                            </button>
                        </header>
                        
                        <div className="flex-1 overflow-hidden p-6 relative">
                            <Preview 
                                originalFile={uploadedFile} 
                                processedFile={processedFile}
                                isProcessing={isProcessing}
                            />
                        </div>
                    </div>

                    {/* Right Panel - Configuration */}
                    <div className="w-md shrink-0 border-l border-gray-800 bg-gray-900/30 h-full">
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
        </main>
    );
}