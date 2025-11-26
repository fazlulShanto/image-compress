declare module 'pica' {
    export default function pica(config?: unknown): {
        resize: (from: HTMLImageElement | HTMLCanvasElement, to: HTMLCanvasElement, options?: unknown) => Promise<HTMLCanvasElement>;
        toBlob: (canvas: HTMLCanvasElement, mimeType: string, quality?: number) => Promise<Blob>;
    };
}
