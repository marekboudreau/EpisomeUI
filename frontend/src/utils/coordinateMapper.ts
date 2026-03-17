export function getArrowPose(firstNucleoid: number, min: number, max: number): number {
    const range = max - min;
    if (range === 0) return 0;
    return ((firstNucleoid - min) * 100) / range;
}