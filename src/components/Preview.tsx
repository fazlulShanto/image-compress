interface PreviewProps {
    originalFile: File | null;
    processedFile: File | null;
    isProcessing: boolean;
    showActualSize?: boolean;
}

export default function Preview({ originalFile, processedFile, isProcessing, showActualSize = false }: PreviewProps) {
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
            <div className="flex-1 flex flex-col min-h-0">
                <div className={`flex-1 flex ${showActualSize ? 'items-start justify-start overflow-auto' : 'items-center justify-center overflow-hidden'} relative min-h-0 bg-gray-900/20 rounded-lg border border-gray-800/50`}>
                    {isProcessing && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10 backdrop-blur-sm">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                        </div>
                    )}
                    <img 
                        src={processedUrl || originalUrl} 
                        alt="Preview" 
                        className={`${showActualSize ? 'max-w-none' : 'w-full h-full object-contain'}`}
                    />
                </div>
            </div>
        </div>
    );
}
