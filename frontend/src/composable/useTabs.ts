import type { TabState } from "@/types/positionType";
import { useNavigation } from "./useNavigation";
import { geneReaderService } from "@/services/geneReaderService";
import { INITIAL_GENE_RANGE } from "@/constants";
import { readonly, ref } from "vue";
import ContextMenu from "@/components/ContextMenu.vue";
import router from '@/router';
import { useArrowMorph } from "./useArrowMorph";
import { markRaw } from 'vue';

const activeTab = ref<number>(0);
const allowedFileExtensions = ['gbff', 'gff3', 'gbk']
const tabs = ref<TabState[]>([]);
const isCurrentTabDefined = ref(false);

export function useTabs(){
    const {min, max, zoom, selectedGene, isAnyGeneSelected, isSwitchingTab, focus, stopPhysic} = useNavigation();
    const {morphToFocus, morphToNormal} = useArrowMorph()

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
        stopPhysic()
        isSwitchingTab.value = true;
        window.electronAPI.updateActiveTab(index);

        saveTabState(activeTab.value)

        const selectedTab = tabs.value[index];
        if(selectedTab?.filePath === null){
            activeTab.value = index
            isCurrentTabDefined.value = false
            return
        }
        
        isCurrentTabDefined.value = true;
        const filePath = selectedTab!.filePath;

        selectedTab!.reader.start(filePath, selectedTab!.min, selectedTab!.max, index);

        min.value = selectedTab!.min
        max.value = selectedTab!.max
        zoom.value = selectedTab!.zoom

        if(selectedTab!.selectedGene){
            selectedGene.value = selectedTab!.selectedGene;
            isAnyGeneSelected.value = true;
            morphToFocus();
        }else {
            selectedGene.value = null;
            isAnyGeneSelected.value = false;
            morphToNormal()
        }

        activeTab.value = index;
        
        selectedTab!.reader.updateGenes(min.value, max.value);

        setTimeout(() => {
            isSwitchingTab.value = false;
        }, 50);
    }

    const addTab = (filePath: string) => {
        const fileExtension = filePath.split('.').pop()?.toLowerCase() || '';
        if (!allowedFileExtensions.includes(fileExtension)) return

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
            reader: markRaw(reader)
        };

        isCurrentTabDefined.value = false;

        if (emptyTabIndex !== -1) {
            tabs.value[emptyTabIndex] = newTab;
            showTab(emptyTabIndex);
        } else {
            tabs.value.push(newTab);
            showTab(tabs.value.length - 1);
        }
    }

    const addEmptyTab = () =>{
        saveTabState(activeTab.value)
        tabs.value.push({
            id: crypto.randomUUID(),
            min: 0,
            max: INITIAL_GENE_RANGE,
            zoom: INITIAL_GENE_RANGE,
            selectedGene: null,
            filePath: null,
            name: "New tab",
            reader: markRaw(new geneReaderService(tabs.value.length))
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
        const tabToDelete = tabs.value[index];
        if (tabToDelete) {
            tabToDelete.reader.clear();
        }

        tabs.value.splice(index, 1)

        if(tabs.value.length === 0){
            isCurrentTabDefined.value = false
            activeTab.value = 0
            tabs.value[index]?.reader.selected.clear();
            router.push("/")
        }else if(activeTab.value === index){
            showTab(Math.max(0, index-1))
        }
    }

    const changeTabOrder = (insertedIndex: number, indexToChange: number, placeBefore: boolean) => {
        const currentActiveId = tabs.value[activeTab.value]?.id;
        const [movedTab] = tabs.value.splice(insertedIndex, 1);

        console.log('--- DEBUT DRAG ---');
        console.log('Index source:', insertedIndex, '| Index cible:', indexToChange);
        console.log('Tab active avant:', activeTab.value, '(ID:', currentActiveId, ')');


        if (movedTab) {
            console.log('Nouvel ordre des IDs:', tabs.value.map(t => t.id));
            const targetIndex = placeBefore ? indexToChange : indexToChange + 1;
            tabs.value.splice(targetIndex, 0, movedTab);


            tabs.value.forEach((tab, i) => {
                if (tab.reader) {
                    tab.reader.updateTabIndex(i);
                }
            });

            const newActiveIndex = tabs.value.findIndex(tab => tab.id === currentActiveId);
            console.log('Nouvel index calculé pour la tab active:', newActiveIndex);
            console.log('Appel de showTab(', newActiveIndex, ')');
            console.log('--- FIN DRAG ---');
            showTab(newActiveIndex);

            return targetIndex
        }
        return insertedIndex
    }

    return{addTab, tabs:tabs, addEmptyTab, showTab, changeTabOrder, deleteTab, activeTab:readonly(activeTab), isCurrentTabDefined:readonly(isCurrentTabDefined)}
}