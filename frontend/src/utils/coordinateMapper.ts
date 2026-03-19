export function getArrowPose(firstNucleoid: number, min: number, max: number): number {
    const range = max - min;
    if (range === 0) return 0;
    return ((firstNucleoid - min) * 100) / range;
}
export function getPixelPose(firstNucleoid: number, min: number, max: number, containerWidth: number): number {
    const range = max - min;
    return ((firstNucleoid - min) * containerWidth) / range;
}
export function getNucleoidPose(pixelX: number, min: number, max: number, containerWidth: number): number {
    const range = max - min;
    return Math.round(min + (pixelX * range) / containerWidth);
}