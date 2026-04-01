import type { TabState } from "@/types/positionType";
import { useNavigation } from "./useNavigation";
import { geneReaderService } from "@/services/geneReaderService";
import { INITIAL_GENE_RANGE } from "@/constants";
import router from "@/router";
import { readonly, ref } from "vue";

const activeTab = ref<number>(0);
const allowedFileExtensions = ['gbff', 'gff3']
const tabs = ref<TabState[]>([]);

export function useTabs(){
    const {min, max, zoom, selectedGene, focus} = useNavigation();

    const saveTabState = (tabIndex: number) => {
        tabs.value[tabIndex] = {
            min: min.value,
            max: max.value,
            zoom: zoom.value,
            selectedGene: selectedGene.value ? selectedGene.value : null,
            filePath: tabs.value[tabIndex]!.filePath
        }
    }

    const showTab = (index: number) => {
        saveTabState(activeTab.value)

        const filePath = tabs.value[index]!.filePath;
        geneReaderService.start(filePath, 0, INITIAL_GENE_RANGE);

        min.value = tabs.value[index]!.min
        max.value = tabs.value[index]!.max
        zoom.value = tabs.value[index]!.zoom

        const tab = tabs.value[index];
        console.log("📂 Tentative de switch vers l'index :", index);
        console.log("📂 Chemin trouvé dans l'onglet :", tab?.filePath);

        if(tabs.value[index]?.selectedGene){
            const selectedGene = tabs.value[index].selectedGene;

            focus(selectedGene.firstNucleoid, selectedGene.lastNucleoid, selectedGene)
        }

        activeTab.value = index;
    }

    const addTab = (filePath: string) => {
        const fileExtension = filePath.split('.').pop()?.toLowerCase() || '';
        if (allowedFileExtensions.includes(fileExtension)) {
            tabs.value.push({
                min: 0,
                max: INITIAL_GENE_RANGE,
                zoom: INITIAL_GENE_RANGE,
                selectedGene: null,
                filePath: filePath
            })
            showTab(tabs.value.length - 1)
        }
    }

    return{saveTabState, addTab, tabs:readonly(tabs), showTab, activeTab:readonly(activeTab)}
}