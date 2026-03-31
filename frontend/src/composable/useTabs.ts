import type { TabState } from "@/types/positionType";
import { useNavigation } from "./useNavigation";
import { geneReaderService } from "@/services/geneReaderService";
import { INITIAL_GENE_RANGE } from "@/constants";
import router from "@/router";

const allowedFileExtensions = ['gbff', 'gff3']
let tabs : TabState[] = [];
const {min, max, zoom, selectedGene, focus} = useNavigation();

export function useTabs(){
    const saveTabState = (tabIndex: number) => {
        tabs[tabIndex] = {
            min: min.value,
            max: max.value,
            zoom: zoom.value,
            selectedGene: selectedGene.value ? selectedGene.value : null,
            filePath: tabs[tabIndex]!.filePath

        }
    }

    const showTab = (index: number) => {
        const filePath = tabs[index]!.filePath;
        geneReaderService.start(filePath, 0, INITIAL_GENE_RANGE);

        min.value = tabs[index]!.min
        max.value = tabs[index]!.max
        zoom.value = tabs[index]!.zoom

        if(tabs[index]?.selectedGene){
            const selectedGene = tabs[index].selectedGene;

            focus(selectedGene.firstNucleoid, selectedGene.lastNucleoid, selectedGene)
        }
    }

    const addTab = (filePath: string) => {
        const fileExtension = filePath.split('.').pop()?.toLowerCase() || '';
        if (allowedFileExtensions.includes(fileExtension)) {
            tabs.push({
                min: 0,
                max: INITIAL_GENE_RANGE,
                zoom: INITIAL_GENE_RANGE,
                selectedGene: null,
                filePath: filePath
            })
            showTab(tabs.length - 1)
        }
    }

    return{saveTabState, addTab}
}