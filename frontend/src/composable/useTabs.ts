import type { TabState, tabUpdate } from "@/types/positionType";
import { useNavigation } from "./useNavigation";
import { geneReaderService } from "@/services/geneReaderService";
import { INITIAL_GENE_RANGE } from "@/constants";
import { computed, readonly, ref } from "vue";
import ContextMenu from "@/components/ContextMenu.vue";
import router from '@/router';
import { useArrowMorph } from "./useArrowMorph";
import { markRaw } from 'vue';
import { useTabStore } from "@/stores/tabStore";


export function useTabs(){
    const {min, max, zoom, selectedGene, isAnyGeneSelected, isSwitchingTab, focus, stopPhysic} = useNavigation();
    const {morphToFocus, morphToNormal} = useArrowMorph()
    const {saveTabState, createTab, createEmptyTab, removeTabFromList, changeTabOrder, changeActiveTab} = useTabStore()

    const handleSaveState = (tabIndex?: number) => {
        const state : tabUpdate= {min: min.value, max: max.value, zoom: zoom.value, selectedGene: selectedGene.value || null}
        saveTabState(tabIndex, state)
    }

    const addTab = (filePath: string) => {
        const indexToShow = createTab(filePath)
        showTab(indexToShow)
    }

    const addEmptyTab = () =>{
        const newTabIndex = createEmptyTab()
        showTab(newTabIndex)
    }

    const deleteTab = (index: number) => {
        const tabToShow = removeTabFromList(index)
        if(tabToShow)showTab(tabToShow)
        else router.push("/")
    }

    const switchTab = (insertedIndex: number, indexToChange: number, placeBefore: boolean) => {
        const newActiveIndex = changeTabOrder(insertedIndex, indexToChange, placeBefore);
        if (newActiveIndex !== undefined) {
            showTab(newActiveIndex);
        }
        return newActiveIndex ?? insertedIndex;
    }

    const showTab = (index: number) => {
        stopPhysic()
        isSwitchingTab.value = true;
        window.electronAPI.updateActiveTab(index);
        
        const activeTab = changeActiveTab(index)

        min.value = activeTab!.min
        max.value = activeTab!.max
        zoom.value = activeTab!.zoom

        if(activeTab!.selectedGene){
            selectedGene.value = activeTab!.selectedGene;
            isAnyGeneSelected.value = true;
            morphToFocus();
        }else {
            selectedGene.value = null;
            isAnyGeneSelected.value = false;
            morphToNormal()
        }

        setTimeout(() => {
            isSwitchingTab.value = false;
        }, 50);
    }
/*
    const combineTabs = (indexToCombine: number) => {        
        const tabToCombine = tabs.value[indexToCombine]

        tabToCombine!.isCombined = true;

        tabToCombine!.reader.updateTabIndex(activeTab.value)
        showTab(activeTab.value)
    }
*/
    return{addTab, addEmptyTab, showTab, switchTab, deleteTab, /*combineTabs*/}
}