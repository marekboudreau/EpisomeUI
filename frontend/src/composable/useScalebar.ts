import { computed, readonly, ref } from "vue";
import { useTabStore } from "@/stores/tabStore";
import { useNavigation } from "@/composable/useNavigation";
import { getArrowPose, getPixelPose } from "@/utils/coordinateMapper";
import { SCALEBAR_TEXT_WIDTH } from "@/constants";
import type { tick } from "@/types/positionType";
import type { Gene } from "@/types/geneType";

const SCROLL_SPEED_TRESHOLD = 250

export function useScaleBar() {
    const scaleBarWidth = ref()
    const { tabs, activeTab, layersToShow } = useTabStore();
    const { min, max, isAnyGeneSelected, selectedGene, getVelocity } = useNavigation();

    const showEmergencyTick = computed(() => Math.abs(getVelocity()) > SCROLL_SPEED_TRESHOLD);

    const centralNucleoid = computed(() => {
        if (!showEmergencyTick.value) return
        return Math.round(min.value + (max.value - min.value) / 2);
    })

    const setScaleBarWidth = (width: number) => {
        scaleBarWidth.value = width;
    }

    const scaleBarTicks = computed<tick[]>(() => {

        if (showEmergencyTick.value) return []
        const width = scaleBarWidth.value;
        const currentMin = min.value;
        const currentMax = max.value;

        if (width <= 0 || !tabs.value[activeTab.value] || tabs.value[activeTab.value]?.filePath === null) {
            return [];
        }

        if (isAnyGeneSelected.value && selectedGene.value) {
            const gene = selectedGene.value;
            const p1 = getArrowPose(gene.firstNucleoid, currentMin, currentMax);
            const p2 = getArrowPose(gene.lastNucleoid, currentMin, currentMax);
            
            const geneWidth = p2 - p1;
            const offset = geneWidth * 0.1;

            return [
                { tickPose: p1 - offset, isComplement: gene.isComplement, tickPoseOnScale: gene.firstNucleoid },
                { tickPose: p2 + offset, isComplement: gene.isComplement, tickPoseOnScale: gene.lastNucleoid }
            ];
        }

        const newTicks: tick[] = [];
        let lastTickPixel = -Infinity;

        const genes = layersToShow.value[0]?.reader.genes.value || [];

        for (let i = 0; i < genes.length; i++) {
            const gene = genes[i];
            if (!gene) continue

            if (gene.firstNucleoid < currentMin || gene.firstNucleoid > currentMax) {
                continue;
            }

            const firstPixel = getPixelPose(gene.firstNucleoid, currentMin, currentMax);

            if (firstPixel > lastTickPixel + SCALEBAR_TEXT_WIDTH) {
                const lastPixel = getPixelPose(gene.lastNucleoid, currentMin, currentMax);

                newTicks.push({
                    tickPose: getArrowPose(gene.firstNucleoid, currentMin, currentMax),
                    isComplement: gene.isComplement,
                    tickPoseOnScale: gene.firstNucleoid
                });

                lastTickPixel = firstPixel;
            }
        }

        return newTicks;
    })

    return { setScaleBarWidth, scaleBarTicks: readonly(scaleBarTicks), centralNucleoid, showEmergencyTick }
}