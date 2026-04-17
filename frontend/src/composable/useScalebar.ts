import { computed, readonly, ref } from "vue";
import { useTabStore } from "@/stores/tabStore";
import { useNavigation } from "@/composable/useNavigation";
import { getArrowPose, getPixelPose } from "@/utils/coordinateMapper";
import { SCALEBAR_TEXT_WIDTH } from "@/constants";
import type { tick } from "@/types/positionType";
import type { Gene } from "@/types/geneType";

const SCROLL_SPEED_TRESHOLD = 250

const scaleBarWidth = ref()
const {tabs, activeTab, layersToShow} = useTabStore();
const { min, max, isAnyGeneSelected, selectedGene, getVelocity } = useNavigation();

const centralNucleoid = computed(() => {
    if(!showEmergencyTick) return
    return Math.round(min.value + (max.value - min.value) / 2);
})

const showEmergencyTick = computed(() => Math.abs(getVelocity()) > SCROLL_SPEED_TRESHOLD);

export function useScaleBar() {
    const setScaleBarWidth = (width: number) => {
        scaleBarWidth.value = width;
    }

    const scaleBarTicks = computed<tick[]>(() => {
        
        if(showEmergencyTick.value) return []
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

    return { setScaleBarWidth, scaleBarTicks: readonly(scaleBarTicks), centralNucleoid, showEmergencyTick }
}