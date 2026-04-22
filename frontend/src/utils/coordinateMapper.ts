import { width } from '@/composable/useWindowSize';

const MARGIN = 40;

export function getArrowPose(firstNucleoid: number, min: number, max: number): number {
    const pixel = getPixelPose(firstNucleoid, min, max);
    return (pixel * 100) / width.value;
}

export function getPixelPose(nucleoid: number, min: number, max: number): number {
    const range = max - min;
    if (range === 0) return MARGIN;
    
    const drawingWidth = width.value - (MARGIN * 2);
    return MARGIN + ((nucleoid - min) * drawingWidth) / range;
}

export function getNucleoidPose(pixelX: number, min: number, max: number): number {
    const range = max - min;
    if (width.value <= MARGIN * 2) return min;
    
    const drawingWidth = width.value - (MARGIN * 2);
    const adjustedPixelX = pixelX - MARGIN;
    
    return Math.round(min + (adjustedPixelX * range) / drawingWidth);
}