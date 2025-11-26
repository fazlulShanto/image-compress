

export interface ConfigState {
    resize: {
        enabled: boolean;
        width: number;
        height: number;
        maintainAspectRatio: boolean;
        unsharpAmount: number;
        unsharpRadius: number;
        unsharpThreshold: number;
    };
    compress: {
        enabled: boolean;
        quality: number;
        mimeType: string;
        checkOrientation: boolean;
        retainExif: boolean;
    };
}

interface ConfigurationProps {
    config: ConfigState;
    onChange: (config: ConfigState) => void;
    onExport: () => void;
    originalDimensions: { width: number; height: number } | null;
    originalFile: File | null;
    processedFile: File | null;
}

const PRESETS = [
    { name: 'Favicon', size: 32, label: '32x32' },
    { name: 'Icon SM', size: 64, label: '64x64' },
    { name: 'Icon MD', size: 128, label: '128x128' },
    { name: 'Icon LG', size: 256, label: '256x256' },
    { name: 'App Icon', size: 512, label: '512x512' },
];

export default function Configuration({ config, onChange, onExport, originalDimensions, originalFile, processedFile }: ConfigurationProps) {
    const handleResizeChange = (key: keyof ConfigState['resize'], value: number | boolean) => {
        const newResize = { ...config.resize, [key]: value };
        
        // Handle aspect ratio
        if (config.resize.maintainAspectRatio && originalDimensions) {
            const ratio = originalDimensions.width / originalDimensions.height;
            if (key === 'width' && typeof value === 'number') {
                newResize.height = Math.round(value / ratio);
            } else if (key === 'height' && typeof value === 'number') {
                newResize.width = Math.round(value * ratio);
            }
        }
        
        onChange({ ...config, resize: newResize });
    };

    const handleCompressChange = (key: keyof ConfigState['compress'], value: number | boolean | string) => {
        onChange({ ...config, compress: { ...config.compress, [key]: value } });
    };

    const applyPreset = (size: number) => {
        const newResize = { 
            ...config.resize, 
            enabled: true, 
            width: size,
            // Natural config (no extra sharpening)
            unsharpAmount: 0,
            unsharpRadius: 0.6,
            unsharpThreshold: 0
        };

        if (originalDimensions) {
             if (config.resize.maintainAspectRatio) {
                 const ratio = originalDimensions.width / originalDimensions.height;
                 newResize.height = Math.round(size / ratio);
             } else {
                 newResize.height = size;
             }
        } else {
            newResize.height = size;
        }

        const newCompress = {
            ...config.compress,
            enabled: true,
            mimeType: 'image/png', // Icons usually need transparency
            quality: 0.9 // High quality for icons
        };

        onChange({ ...config, resize: newResize, compress: newCompress });
    };

    const formatSize = (bytes: number) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const getExportText = () => {
        if (!processedFile || !originalFile) return 'Export Image';
        
        const savedPercent = Math.round((1 - processedFile.size / originalFile.size) * 100);
        // If saved is negative (file got bigger), show 0% saved or just size? 
        // Let's show negative saved if it happens, or just size.
        // User request: Export image ( xx kb/ yy% saved)
        
        return `Export Image (${formatSize(processedFile.size)} / ${savedPercent}% saved)`;
    };

    return (
        <div className="h-full flex flex-col bg-gray-900/30">
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                <h3 className="text-lg font-semibold text-gray-300 mb-6 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                    </svg>
                    Configuration
                </h3>

                {/* Resize Section */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                        <label className="text-sm font-medium text-gray-400">Resize Image</label>
                        <button 
                            onClick={() => handleResizeChange('enabled', !config.resize.enabled)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${config.resize.enabled ? 'bg-blue-600' : 'bg-gray-700'}`}
                        >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${config.resize.enabled ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                    </div>

                    {config.resize.enabled && (
                        <div className="space-y-6 pl-2 border-l-2 border-gray-800">
                            {/* Presets */}
                            <div>
                                <label className="block text-xs text-gray-500 mb-2">Icon Presets (Optimized)</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {PRESETS.map(preset => (
                                        <button
                                            key={preset.name}
                                            onClick={() => applyPreset(preset.size)}
                                            className="px-2 py-2 bg-gray-800 hover:bg-gray-700 text-xs text-gray-300 rounded border border-gray-700 transition-colors flex flex-col items-center gap-1"
                                            title={`Sets size to ${preset.size}x${preset.size}, enables sharpening, and sets format to PNG`}
                                        >
                                            <span className="font-medium">{preset.name}</span>
                                            <span className="text-[10px] text-gray-500">{preset.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs text-gray-500 mb-1">Width (px)</label>
                                    <input
                                        type="number"
                                        value={config.resize.width}
                                        onChange={(e) => handleResizeChange('width', parseInt(e.target.value) || 0)}
                                        className="w-full bg-gray-950 border border-gray-700 rounded-md px-3 py-2 text-sm text-white focus:ring-1 focus:ring-blue-500 outline-none"
                                    />
                                    <input
                                        type="range"
                                        min="1"
                                        max={originalDimensions ? originalDimensions.width * 2 : 4096}
                                        value={config.resize.width || 0}
                                        onChange={(e) => handleResizeChange('width', parseInt(e.target.value) || 0)}
                                        className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500 mt-3 block"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-500 mb-1">Height (px)</label>
                                    <input
                                        type="number"
                                        value={config.resize.height}
                                        onChange={(e) => handleResizeChange('height', parseInt(e.target.value) || 0)}
                                        className="w-full bg-gray-950 border border-gray-700 rounded-md px-3 py-2 text-sm text-white focus:ring-1 focus:ring-blue-500 outline-none"
                                    />
                                    <input
                                        type="range"
                                        min="1"
                                        max={originalDimensions ? originalDimensions.height * 2 : 4096}
                                        value={config.resize.height || 0}
                                        onChange={(e) => handleResizeChange('height', parseInt(e.target.value) || 0)}
                                        className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500 mt-3 block"
                                    />
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="aspect"
                                    checked={config.resize.maintainAspectRatio}
                                    onChange={(e) => handleResizeChange('maintainAspectRatio', e.target.checked)}
                                    className="rounded bg-gray-950 border-gray-700 text-blue-600 focus:ring-blue-500"
                                />
                                <label htmlFor="aspect" className="text-sm text-gray-400">Maintain aspect ratio</label>
                            </div>

                            {/* Advanced Pica Options */}
                            <div className="pt-4 border-t border-gray-800">
                                <p className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wider">Advanced Resize (Pica)</p>
                                <div className="space-y-4">
                                    <div>
                                        <div className="flex justify-between mb-1">
                                            <label className="text-xs text-gray-500">Unsharp Amount</label>
                                            <span className="text-xs text-blue-400">{config.resize.unsharpAmount}</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="0"
                                            max="200"
                                            value={config.resize.unsharpAmount}
                                            onChange={(e) => handleResizeChange('unsharpAmount', parseInt(e.target.value))}
                                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">Radius (0.5-2.0)</label>
                                            <input
                                                type="number"
                                                step="0.1"
                                                min="0.5"
                                                max="2.0"
                                                value={config.resize.unsharpRadius}
                                                onChange={(e) => handleResizeChange('unsharpRadius', parseFloat(e.target.value))}
                                                className="w-full bg-gray-950 border border-gray-700 rounded-md px-3 py-2 text-sm text-white focus:ring-1 focus:ring-blue-500 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">Threshold (0-255)</label>
                                            <input
                                                type="number"
                                                min="0"
                                                max="255"
                                                value={config.resize.unsharpThreshold}
                                                onChange={(e) => handleResizeChange('unsharpThreshold', parseInt(e.target.value))}
                                                className="w-full bg-gray-950 border border-gray-700 rounded-md px-3 py-2 text-sm text-white focus:ring-1 focus:ring-blue-500 outline-none"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Compression Section */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <label className="text-sm font-medium text-gray-400">Compression</label>
                        <button 
                            onClick={() => handleCompressChange('enabled', !config.compress.enabled)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${config.compress.enabled ? 'bg-blue-600' : 'bg-gray-700'}`}
                        >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${config.compress.enabled ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                    </div>

                    {config.compress.enabled && (
                        <div className="space-y-6 pl-2 border-l-2 border-gray-800">
                            <div>
                                <div className="flex justify-between mb-1">
                                    <label className="text-xs text-gray-500">Quality</label>
                                    <span className="text-xs text-blue-400">{Math.round(config.compress.quality * 100)}%</span>
                                </div>
                                <input
                                    type="range"
                                    min="0.1"
                                    max="1"
                                    step="0.01"
                                    value={config.compress.quality}
                                    onChange={(e) => handleCompressChange('quality', parseFloat(e.target.value))}
                                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                                />
                                <div className="flex justify-between mt-1 text-[10px] text-gray-600">
                                    <span>Low Size</span>
                                    <span>High Quality</span>
                                </div>
                            </div>

                            {/* Advanced Compressor Options */}
                            <div className="pt-4 border-t border-gray-800">
                                <p className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wider">Advanced Compression</p>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">Output Format</label>
                                        <select
                                            value={config.compress.mimeType}
                                            onChange={(e) => handleCompressChange('mimeType', e.target.value)}
                                            className="w-full bg-gray-950 border border-gray-700 rounded-md px-3 py-2 text-sm text-white focus:ring-1 focus:ring-blue-500 outline-none"
                                        >
                                            <option value="auto">Auto (Original)</option>
                                            <option value="image/jpeg">JPEG</option>
                                            <option value="image/png">PNG</option>
                                            <option value="image/webp">WebP</option>
                                        </select>
                                    </div>
                                    
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="checkbox"
                                                id="checkOrientation"
                                                checked={config.compress.checkOrientation}
                                                onChange={(e) => handleCompressChange('checkOrientation', e.target.checked)}
                                                className="rounded bg-gray-950 border-gray-700 text-blue-600 focus:ring-blue-500"
                                            />
                                            <label htmlFor="checkOrientation" className="text-sm text-gray-400">Auto-rotate (Check Orientation)</label>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="checkbox"
                                                id="retainExif"
                                                checked={config.compress.retainExif}
                                                onChange={(e) => handleCompressChange('retainExif', e.target.checked)}
                                                className="rounded bg-gray-950 border-gray-700 text-blue-600 focus:ring-blue-500"
                                            />
                                            <label htmlFor="retainExif" className="text-sm text-gray-400">Retain EXIF Data</label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="p-4 lg:p-6 border-t border-gray-800 bg-gray-900/50">
                <button
                    onClick={onExport}
                    className="w-full py-3 lg:py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold shadow-lg shadow-blue-900/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 shrink-0 text-sm lg:text-base"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    {getExportText()}
                </button>
            </div>
        </div>
    );
}
