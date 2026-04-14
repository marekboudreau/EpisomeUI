import { INITIAL_GENE_RANGE } from "@/constants";
import { geneReaderService } from "@/services/geneReaderService";
import type { Gene } from "@/types/geneType";
import type { TabState, tabUpdate, tick } from "@/types/positionType";
import { getArrowPose, getPixelPose } from "@/utils/coordinateMapper";
import { computed, markRaw, readonly, ref } from "vue";
import {SCALEBAR_TEXT_WIDTH} from '@/constants'

const ALLOWED_FILE_EXTENSIONS = ['gbff', 'gff3', 'gbk']

const tabs = ref<TabState[]>([]);
const activeTab = ref<number>(0);
const scaleBarWidth = ref();

const isCurrentTabDefined = computed(() => {
    if(!activeTab)return
    if(tabs.value[activeTab.value]?.filePath === null) return false
    else return true
})

const isAnyGeneSelected = computed(() => {
    const currentTab = tabs.value[activeTab.value]
    
    if(currentTab?.selectedGene === null) return false;
    else return true; 
})

const scaleBarTicks = computed<tick[]>(()  => {
    const currentTab = tabs.value[activeTab.value];
        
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

    const genes = currentTab?.reader.genes.value
    //cree la a partir de la liste des genes
    const newGenes = genes.reduce((newTicks: {tickPose: number, isComplement: boolean, tickPoseOnScale: number}[], gene: Gene) => {
        //si hors de limites
        if (gene.firstNucleoid < currentTab!.min || gene.firstNucleoid > currentTab.max) {
            return newTicks;
        }

        //definition des parametres du tick actuelle
        const pose = getArrowPose(gene.firstNucleoid, currentTab.min, currentTab.max);
        const firstNucleoidInPixel = getPixelPose(gene.firstNucleoid, currentTab.min, currentTab.max, scaleBarWidth.value);
        const lastNucleoidInPixel = getPixelPose(gene.lastNucleoid, currentTab.min, currentTab.max, scaleBarWidth.value);
        const widthInPixel = lastNucleoidInPixel - firstNucleoidInPixel;

        //si c'est le premier tick de la liste, initier la liste normalement
        if (newTicks.length === 0) {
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
        const lastAddedTickInPixel = getPixelPose(lastAddedTick.tickPoseOnScale, currentTab.min, currentTab.max, scaleBarWidth.value);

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
    return newGenes;
})

const layersToShow = computed(() => {
    const active = tabs.value[activeTab.value];
    if(!active) return [];

    const combinedTabs = tabs.value.filter((tab, index) => 
        tab.isCombined && index !== activeTab.value
    );
    return [active, ...combinedTabs];
})

const setScaleBarWidth = (width: number) => {
    scaleBarWidth.value = width;
} 

export function useTabStore(){

    const getFileName = (filepath: string) => {
        const baseName = filepath.split('/').pop() || '';
        const name =  baseName.replace(/\.[^/.]+$/, "");

        const existingNames = tabs.value.filter((t): t is TabState => t !== null).map(t => t.name);
        if(!existingNames.includes(name)){
            return name
        }else{
            let counter = 1;

            while(existingNames.includes(`${name} (${counter})`)){
                counter++
            }
            return `${name} (${counter})`
        }
    }
    
    const saveTabState = (index?: number, state?: tabUpdate) => {
        const tab = tabs.value[index || activeTab.value]
        if(tab){

            tabs.value[index || activeTab.value] = {
                ...tab,
                ...state
            };
        }
    }

    const createTab = (filePath: string) : number => {
        const fileExtension = filePath.split('.').pop()?.toLowerCase() || '';
        if (!ALLOWED_FILE_EXTENSIONS.includes(fileExtension)) return activeTab.value

        const emptyTabIndex = tabs.value.findIndex(t => t.filePath === null);
        const targetIndex = emptyTabIndex !== -1 ? emptyTabIndex : tabs.value.length;

        const reader = new geneReaderService(targetIndex);
        const newTab: TabState = {
            id: emptyTabIndex !== -1 ? tabs.value[emptyTabIndex]!.id : crypto.randomUUID(),
            min: 0,
            max: INITIAL_GENE_RANGE,
            zoom: INITIAL_GENE_RANGE,
            selectedGene: null,
            filePath: filePath,
            name: getFileName(filePath),
            reader: markRaw(reader),
            isCombined: false
        };

        if (emptyTabIndex !== -1) {
            tabs.value[emptyTabIndex] = newTab;
        } else {
            tabs.value.push(newTab);
        }
        return targetIndex
    }

    const createEmptyTab = () =>{
        saveTabState(activeTab.value)
        tabs.value.push({
            id: crypto.randomUUID(),
            min: 0,
            max: INITIAL_GENE_RANGE,
            zoom: INITIAL_GENE_RANGE,
            selectedGene: null,
            filePath: null,
            name: "New tab",
            reader: markRaw(new geneReaderService(tabs.value.length)),
            isCombined: false
        })
        return tabs.value.length - 1
    }
    
    const removeTabFromList = (index: number): number | null => {
        const tabToDelete = tabs.value[index];
        if (tabToDelete) {
            tabToDelete.reader.clear();
        }

        tabs.value.splice(index, 1)

        if(tabs.value.length === 0){
            activeTab.value = 0
            tabs.value[index]?.reader.selected.clear();
        }else if(activeTab.value === index){
            return (Math.max(0, index-1))
        }
        return null
    }

    const changeTabOrder = (insertedIndex: number, indexToChange: number, placeBefore: boolean) => {
        const currentActiveId = tabs.value[activeTab.value]?.id;
        const [movedTab] = tabs.value.splice(insertedIndex, 1);

        if (movedTab) {
            const targetIndex = placeBefore ? indexToChange : indexToChange + 1;
            tabs.value.splice(targetIndex, 0, movedTab);


            tabs.value.forEach((tab, i) => {
                if (tab.reader) {
                    tab.reader.updateTabIndex(i);
                }
            });

            const newActiveIndex = tabs.value.findIndex(tab => tab.id === currentActiveId);
            return newActiveIndex
        }
    }

    const updateGenesFromActiveTab = (min: number, max:number) => {
        tabs.value.forEach((tab, index) => {
            if(tab.isCombined || index === activeTab.value){
                tab.reader.updateGenes(min, max)
            }
        })
    }
    
    const changeActiveTab = (index: number) : TabState => {
        saveTabState();
        activeTab.value = index;
        const tab = tabs.value[activeTab.value]

        tabs.value[activeTab.value]!.reader.start(tab!.filePath, tab!.min, tab!.max);
        tab!.reader.updateGenes(tab!.min, tab!.max);

        return tabs.value[index] as TabState;
    }

    const getTabNumber = () : number => {
        return tabs.value.length
    }

    return {layersToShow, isCurrentTabDefined, scaleBarTicks:readonly(scaleBarTicks), activeTab:readonly(activeTab), tabs: readonly(tabs), changeActiveTab, saveTabState, createTab, setScaleBarWidth, createEmptyTab, removeTabFromList, isAnyGeneSelected, changeTabOrder, updateGenesFromActiveTab, getTabNumber}
}