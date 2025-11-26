interface PreviewProps {
    originalFile: File | null;
    processedFile: File | null;
    isProcessing: boolean;
}

export default function Preview({ originalFile, processedFile, isProcessing }: PreviewProps) {
    if (!originalFile) return null;

    const formatSize = (bytes: number) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const originalUrl = URL.createObjectURL(originalFile);
    const processedUrl = processedFile ? URL.createObjectURL(processedFile) : null;

    return (
        <div className="flex flex-col h-full gap-4">
            {/* Stats Bar - Moved to top for better visibility and space usage */}
            <div className="hidden grid-cols-2 gap-4 shrink-0">
                <div className="bg-gray-900/50 p-3 rounded-lg border border-gray-800 flex justify-between items-center">
                    <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">Original</span>
                    <span className="text-sm font-medium text-gray-200">{formatSize(originalFile.size)}</span>
                </div>
                <div className="bg-gray-900/50 p-3 rounded-lg border border-gray-800 flex justify-between items-center">
                    <div className="flex flex-col">
                        <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">Output</span>
                        {processedFile && (
                            <span className="text-[10px] text-green-500">
                                {Math.round((1 - processedFile.size / originalFile.size) * 100)}% saved
                            </span>
                        )}
                    </div>
                    <span className="text-sm font-medium text-blue-400">
                        {processedFile ? formatSize(processedFile.size) : '-'}
                    </span>
                </div>
            </div>

            {/* Preview Area - Flex grow to fill remaining space */}
            <div className="flex-1 bg-gray-900/50 rounded-xl p-4 border border-gray-800 flex flex-col min-h-0">
                <h3 className="text-lg font-semibold text-gray-300 mb-4 flex items-center gap-2 shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    Preview
                </h3>
                
                <div className="flex-1 flex items-center justify-center bg-gray-950/50 rounded-lg overflow-hidden relative border border-gray-800/50 min-h-0">
                    {isProcessing && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10 backdrop-blur-sm">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                        </div>
                    )}
                    <img 
                        src={processedUrl || originalUrl} 
                        alt="Preview" 
                        className="max-w-full max-h-full object-contain" 
                    />
                </div>
            </div>
        </div>
    );
}
