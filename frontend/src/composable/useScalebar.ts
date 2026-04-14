import { computed, readonly, ref } from "vue";
import { useTabStore } from "@/stores/tabStore";
import { useNavigation } from "@/composable/useNavigation";
import { getArrowPose, getPixelPose } from "@/utils/coordinateMapper";
import { SCALEBAR_TEXT_WIDTH } from "@/constants";
import type { tick } from "@/types/positionType";
import type { Gene } from "@/types/geneType";

const scaleBarWidth = ref()
const {tabs, activeTab, layersToShow} = useTabStore();
const { min, max } = useNavigation();

export function useScaleBar(){
    const setScaleBarWidth = (width: number) => {
        scaleBarWidth.value = width;
    }
    
    const scaleBarTicks = computed<tick[]>(()  => {
        const currentTab = tabs.value[activeTab.value];

        const currentMin = min.value;
        const currentMax = max.value;
        
        if(scaleBarWidth.value <= 0) return [];
        if(currentTab?.filePath === null || !currentTab) return [];
    
        //si gene selectionne, mettre laffichage en fonction
        if(currentTab?.selectedGene != null){
            const selectedGene = currentTab.selectedGene;
            return [
                {tickPose: 0, isComplement: selectedGene.isComplement, tickPoseOnScale: selectedGene.firstNucleoid},
                {tickPose: 100, isComplement: selectedGene.isComplement, tickPoseOnScale: selectedGene.lastNucleoid}
            ]
        }
    
        const allGenes = layersToShow.value.flatMap(layer => layer.reader.genes.value || []);
        const newGenes = allGenes.reduce((newTicks: {tickPose: number, isComplement: boolean, tickPoseOnScale: number}[], gene: Gene) => {
            //si hors de limites
            if (gene.firstNucleoid < currentMin || gene.firstNucleoid > currentMax) {
                return newTicks;
            }
    
            //definition des parametres du tick actuelle
            const pose = getArrowPose(gene.firstNucleoid, currentMin, currentMax);
            const firstNucleoidInPixel = getPixelPose(gene.firstNucleoid, currentMin, currentMax, scaleBarWidth.value);
            const lastNucleoidInPixel = getPixelPose(gene.lastNucleoid, currentMin, currentMax, scaleBarWidth.value);
            const widthInPixel = lastNucleoidInPixel - firstNucleoidInPixel;
    
            //si c'est le premier tick de la liste, initier la liste normalement
            if (newTicks.length === 0) {
                console.log(`--- ANALYSE ALIGNEMENT ---`);
                console.log(`[MATH GÈNE] Nucleoid: ${gene.firstNucleoid} | Pose calculée: ${pose.toFixed(2)}% | Pixel théorique: ${firstNucleoidInPixel.toFixed(1)}px`);

                newTicks.push({ 
                    tickPose: pose, 
                    isComplement: gene.isComplement, 
                    tickPoseOnScale: gene.firstNucleoid 
                });
                return newTicks;
            }
    
            //recuperation de la position du dernier tick
            const lastAddedTick = newTicks[newTicks.length - 1];
            if (!lastAddedTick) return newTicks
            const lastAddedTickInPixel = getPixelPose(lastAddedTick.tickPoseOnScale, currentMin, currentMax, scaleBarWidth.value);
    
            //si il ny a pas d'overlap avec le texte, ajouter le tick a la liste
            if (widthInPixel >= SCALEBAR_TEXT_WIDTH || firstNucleoidInPixel > lastAddedTickInPixel + SCALEBAR_TEXT_WIDTH) {
                newTicks.push({ 
                    tickPose: pose, 
                    isComplement: gene.isComplement, 
                    tickPoseOnScale: gene.firstNucleoid 
                });
            }
            
            return newTicks as tick[];
        }, []);
        console.log(`[DATA TICK] Envoyé au CSS -> left: ${newGenes[0].tickPose.toFixed(2)}%`);
        return newGenes;
    })

    return {setScaleBarWidth, scaleBarTicks:readonly(scaleBarTicks)}
}