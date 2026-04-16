import { computed, readonly, ref } from "vue";
import { useTabStore } from "@/stores/tabStore";
import { useNavigation } from "@/composable/useNavigation";
import { getArrowPose, getPixelPose } from "@/utils/coordinateMapper";
import { SCALEBAR_TEXT_WIDTH } from "@/constants";
import type { tick } from "@/types/positionType";
import type { Gene } from "@/types/geneType";

const scaleBarWidth = ref()
const {tabs, activeTab, layersToShow} = useTabStore();
const { min, max, isAnyGeneSelected, selectedGene } = useNavigation();

export function useScaleBar() {
    const setScaleBarWidth = (width: number) => {
        scaleBarWidth.value = width;
    }

    const scaleBarTicks = computed<tick[]>(() => {
        const width = scaleBarWidth.value;
        const currentMin = min.value;
        const currentMax = max.value;

        if (width <= 0 || !tabs.value[activeTab.value] || tabs.value[activeTab.value]?.filePath === null) {
            return [];
        }

        if (isAnyGeneSelected.value && selectedGene.value) {
            const gene = selectedGene.value;
            return [
                { tickPose: 0, isComplement: gene.isComplement, tickPoseOnScale: gene.firstNucleoid },
                { tickPose: 100, isComplement: gene.isComplement, tickPoseOnScale: gene.lastNucleoid }
            ];
        }

        const newTicks: tick[] = [];
        let lastTickPixel = -Infinity;

        const genes = layersToShow.value[0]?.reader.genes.value || [];

        for (let i = 0; i < genes.length; i++) {
            const gene = genes[i];

            if (gene.firstNucleoid < currentMin || gene.firstNucleoid > currentMax) {
                continue;
            }

            const firstPixel = getPixelPose(gene.firstNucleoid, currentMin, currentMax, width);

            if (firstPixel > lastTickPixel + SCALEBAR_TEXT_WIDTH) {
                const lastPixel = getPixelPose(gene.lastNucleoid, currentMin, currentMax, width);
                const geneWidth = lastPixel - firstPixel;

                newTicks.push({
                    tickPose: (firstPixel / width) * 100,
                    isComplement: gene.isComplement,
                    tickPoseOnScale: gene.firstNucleoid
                });

                lastTickPixel = firstPixel;
            }
        }

        return newTicks;
    })

    return { setScaleBarWidth, scaleBarTicks: readonly(scaleBarTicks) }
}