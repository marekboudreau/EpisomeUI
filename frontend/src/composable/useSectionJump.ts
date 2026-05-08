import { useTabStore } from "@/stores/tabStore";
import { useNavigation } from "./useNavigation";

export function useSectionJump() {
    const { getPlasmidFilterRegions, getCurrentFilterRegionIndex, setCurrentFilterRegionIndex } = useTabStore()
    const { goToPose } = useNavigation()

    const jumpForward = () => {
        const filterRegions = getPlasmidFilterRegions();
        if (filterRegions.length === 0) return;

        let currentRegionIndex = getCurrentFilterRegionIndex()

        if (currentRegionIndex < filterRegions.length - 1) {
            currentRegionIndex++
            setCurrentFilterRegionIndex(currentRegionIndex)

            const region = filterRegions[currentRegionIndex]
            const regionHalfLength = (region!.end - region!.start) / 2
            if (region) goToPose(region.start + regionHalfLength)
        }
    }

    const jumpBackward = () => {
        const filterRegions = getPlasmidFilterRegions();
        if (filterRegions.length === 0) return;

        let currentRegionIndex = getCurrentFilterRegionIndex()

        if (currentRegionIndex > 0) {
            currentRegionIndex--
            setCurrentFilterRegionIndex(currentRegionIndex)

            const region = filterRegions[currentRegionIndex]
            const regionHalfLength = (region!.end - region!.start) / 2
            if (region) goToPose(region.start + regionHalfLength)
        }
    }

    const reset = () => {
        setCurrentFilterRegionIndex(-1);
    }

    return { jumpForward, jumpBackward, reset }
}