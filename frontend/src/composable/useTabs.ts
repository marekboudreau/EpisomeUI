import type { TabState } from "@/types/positionType";
import { useNavigation } from "./useNavigation";
import { geneReaderService } from "@/services/geneReaderService";
import { INITIAL_GENE_RANGE } from "@/constants";
import { readonly, ref } from "vue";
import ContextMenu from "@/components/ContextMenu.vue";
import router from '@/router';

const activeTab = ref<number>(0);
const allowedFileExtensions = ['gbff', 'gff3']
const tabs = ref<TabState[]>([]);
const isCurrentTabDefined = ref();

export function useTabs(){
    const {min, max, zoom, selectedGene, focus} = useNavigation();

    const saveTabState = (tabIndex: number) => {
        const tab = tabs.value[tabIndex];
        if(!tab) return;

        tabs.value[tabIndex] = {
            ...tab,
            min: min.value,
            max: max.value,
            zoom: zoom.value,
            selectedGene: selectedGene.value ? selectedGene.value : null,
            filePath: tabs.value[tabIndex]!.filePath,
        }
    }

    const showTab = (index: number) => {
        saveTabState(activeTab.value)

        const selectedTab = tabs.value[index];
        if(selectedTab?.filePath === null){
            activeTab.value = index
            isCurrentTabDefined.value = false
            return
        }
        
        isCurrentTabDefined.value = true;
        const filePath = selectedTab!.filePath;
        geneReaderService.start(filePath, 0, INITIAL_GENE_RANGE);

        min.value = selectedTab!.min
        max.value = selectedTab!.max
        zoom.value = selectedTab!.zoom

        if(tabs.value[index]?.selectedGene){
            const selectedGene = tabs.value[index].selectedGene;

            focus(selectedGene.firstNucleoid, selectedGene.lastNucleoid, selectedGene)
        }

        activeTab.value = index;
    }

    const addTab = (filePath: string) => {
        const fileExtension = filePath.split('.').pop()?.toLowerCase() || '';
        if (allowedFileExtensions.includes(fileExtension)) {
            if(tabs.value[activeTab.value]?.filePath === null){
                tabs.value[activeTab.value] = {
                    min: 0,
                    max: INITIAL_GENE_RANGE,
                    zoom: INITIAL_GENE_RANGE,
                    selectedGene: null,
                    filePath: filePath,
                    name: getFileName(filePath)
                }
            }else{
                tabs.value.push({
                    min: 0,
                    max: INITIAL_GENE_RANGE,
                    zoom: INITIAL_GENE_RANGE,
                    selectedGene: null,
                    filePath: filePath,
                    name: getFileName(filePath)
                })
            }
            showTab(tabs.value.length - 1)
        }
    }

    const addEmptyTab = () =>{
        saveTabState(activeTab.value)
        tabs.value.push({
            min: 0,
            max: INITIAL_GENE_RANGE,
            zoom: INITIAL_GENE_RANGE,
            selectedGene: null,
            filePath: null,
            name: "New tab"
        })
        showTab(tabs.value.length - 1)
    }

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

    const deleteTab = (index: number) => {//regler sa ici pour quand on delete la derniere tab
        tabs.value.splice(index, 1)

        if(tabs.value.length === 0){
            isCurrentTabDefined.value = false
            activeTab.value = 0
            router.push("/")
        }else if(activeTab.value === index){
            showTab(Math.max(0, index-1))
        }
    }

    return{addTab, tabs:readonly(tabs), addEmptyTab, showTab, deleteTab, activeTab:readonly(activeTab), isCurrentTabDefined:readonly(isCurrentTabDefined)}
}