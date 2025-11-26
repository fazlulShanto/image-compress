import { useState, useEffect } from "react";
import Dropzone from "../../components/Dropzone";
import Preview from "../../components/Preview";
import Configuration, { type ConfigState } from "../../components/Configuration";
import { useImageProcessing } from "../../hooks/useImageProcessing";
import { formatSize } from "../../misc/utils";

export default function ImageCompress() {
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [showActualSize, setShowActualSize] = useState(false);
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
        <main className="h-screen w-screen overflow-hidden bg-gray-950 text-white font-sans selection:bg-blue-500/30 flex flex-col">
            <div className="flex-1 min-h-0 w-full">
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
                    <div className="flex flex-col lg:flex-row h-full">
                        {/* Left Panel - Header + Preview */}
                        <div className="flex-1 flex flex-col min-w-0 bg-gray-950/50 h-[40vh] lg:h-auto">
                            <header className="h-16 flex items-center justify-between px-4 lg:px-6 shrink-0 border-b border-gray-800 bg-gray-950">
                                <div>
                                    <h1 className="text-lg lg:text-xl font-bold bg-linear-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent hidden sm:block">
                                        Image Utility
                                    </h1>
                                </div>
                                <div className="flex items-center gap-4 overflow-hidden">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs lg:text-sm text-gray-100 truncate max-w-[100px] sm:max-w-[200px]">{uploadedFile.name}</span>
                                        <span className="text-xs lg:text-sm text-gray-400 whitespace-nowrap">({formatSize(uploadedFile.size)})</span>
                                    </div>
                                    
                                    <div className="h-4 w-px bg-gray-800 mx-2"></div>

                                    <button
                                        onClick={() => setShowActualSize(!showActualSize)}
                                        className={`text-xs px-2 py-1 rounded border transition-colors ${showActualSize ? 'bg-blue-500/20 border-blue-500 text-blue-400' : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-gray-300'}`}
                                        title={showActualSize ? "Fit to screen" : "Show actual size"}
                                    >
                                        {showActualSize ? "1:1" : "Fit"}
                                    </button>

                                    <button 
                                        onClick={() => {
                                            setUploadedFile(null);
                                            setConfig(prev => ({ ...prev, resize: { ...prev.resize, width: 0, height: 0 } }));
                                        }}
                                        className="text-xs lg:text-sm text-gray-100 hover:text-white bg-gray-800 hover:bg-gray-700 transition-colors px-3 py-1.5 rounded-md shrink-0"
                                    >
                                        New
                                    </button>
                                </div>
                            </header>
                            
                            <div className="flex-1 overflow-hidden p-4 lg:p-6 relative">
                                <Preview 
                                    originalFile={uploadedFile} 
                                    processedFile={processedFile}
                                    isProcessing={isProcessing}
                                    showActualSize={showActualSize}
                                />
                            </div>
                        </div>

                        {/* Right Panel - Configuration */}
                        <div className="w-full lg:w-md shrink-0 border-t lg:border-t-0 lg:border-l border-gray-800 bg-gray-900/30 flex-1 lg:flex-none lg:h-full min-h-0">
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
            
            <footer className="shrink-0 h-8 bg-gray-950 border-t border-gray-800 flex items-center justify-center gap-2 text-[10px] text-gray-200">
                <span>Open Source on</span>
                <a 
                    href="https://github.com/fazlulShanto/image-compress" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:text-blue-400 transition-colors"
                >
                    <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
                    </svg>
                    GitHub
                </a>
            </footer>
        </main>
    );
}