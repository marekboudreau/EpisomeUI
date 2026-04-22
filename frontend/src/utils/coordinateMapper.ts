export function getArrowPose(firstNucleoid: number, min: number, max: number): number {
    const range = max - min;
    if (range === 0) return 0;
    return ((firstNucleoid - min) * 100) / range;
}

export function getPixelPose(nucleoid: number, min: number, max: number, width: number): number {
    const range = max - min;
    if (range === 0) return 0;
    return ((nucleoid - min) * width) / range;
}

export function getNucleoidPose(pixelX: number, min: number, max: number, width: number): number {
    const range = max - min;
    if (width === 0) return min;
    return Math.round(min + (pixelX * range) / width);
}