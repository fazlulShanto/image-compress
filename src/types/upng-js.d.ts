declare module 'upng-js' {
    export function encode(imgs: ArrayBuffer[], w: number, h: number, cnum: number, dels?: number[]): ArrayBuffer;
    export function decode(buff: ArrayBuffer): {
        width: number;
        height: number;
        depth: number;
        ctype: number;
        frames: {
            rect: { x: number; y: number; width: number; height: number };
            delay: number;
            dispose: number;
            blend: number;
        }[];
        tabs: {
            acTL?: { num_frames: number; num_plays: number };
            pHYs?: { x: number; y: number; unit: number };
            cHRM?: { white: number[]; red: number[]; green: number[]; blue: number[] };
            gAMA?: number;
            iCCP?: { name: string; profile: ArrayBuffer };
            sRGB?: number;
            bKGD?: number[] | number;
        };
        data: ArrayBuffer;
    };
    export function toRGBA8(out: {
        width: number;
        height: number;
        depth: number;
        ctype: number;
        frames: unknown[];
        tabs: unknown;
        data: ArrayBuffer;
    }): ArrayBuffer[];
}
