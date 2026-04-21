import { useNavigation } from "@/composable/useNavigation";
import { useWindowSize } from "@/composable/useWindowSize";

const { min, max } = useNavigation();
const { width } = useWindowSize();

export function getArrowPose(firstNucleoid: number): number {
    const range = max.value - min.value;
    if (range === 0) return 0;
    return ((firstNucleoid - min.value) * 100) / range;
}
export function getPixelPose(nucleoid: number): number {
    const range = max.value - min.value;
    console.log("getpixelpose: min: " + min.value + " | max: " + max.value)
    return ((nucleoid - min.value) * width.value) / range;
}
export function getNucleoidPose(pixelX: number): number {
    const range = max.value - min.value;
    console.log("getNucleoidPose: min: " + min.value + " | max: " + max.value)
    return Math.round(min.value + (pixelX * range) / width.value);
}