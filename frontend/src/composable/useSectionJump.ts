import { useTabStore } from "@/stores/tabStore";
import { useNavigation } from "./useNavigation";

export function useSectionJump() {
    const { getPlasmidFilterRegions, getCurrentFilterRegionIndex, setCurrentFilterRegionIndex } = useTabStore()
    const { jumpToSection } = useNavigation()

    const jumpForward = () => {
        const filterRegions = getPlasmidFilterRegions();
        if (filterRegions.length === 0) return;

        let currentRegionIndex = getCurrentFilterRegionIndex()

        if (currentRegionIndex < filterRegions.length - 1) {
            currentRegionIndex++
            setCurrentFilterRegionIndex(currentRegionIndex)

            const region = filterRegions[currentRegionIndex]
            if (region) jumpToSection(region.start, region.end)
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
            if (region) jumpToSection(region.start, region.end)
        }
    }

    const reset = () => {
        setCurrentFilterRegionIndex(-1);
    }

    return { jumpForward, jumpBackward, reset }
}