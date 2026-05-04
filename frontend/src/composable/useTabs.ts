import type { tabUpdate } from "@/types/positionType";
import { useNavigation } from "./useNavigation";
import router from '@/router';
import { useArrowMorph } from "./useArrowMorph";
import { markRaw, ref } from 'vue';
import { useTabStore } from "@/stores/tabStore";
import { plasmidReaderService } from "@/services/plasmidReaderService";


export function useTabs() {
    const { min, max, zoom, selectedGene, isAnyGeneSelected, isSwitchingTab, focus, stopPhysic, getTotalGenomeLength } = useNavigation();
    const { morphToFocus, morphToNormal } = useArrowMorph()
    const { saveCurrentTabState, createTab, createEmptyTab, removeTabFromList, changeTabOrder, changeActiveTab, addPlasmidReader } = useTabStore()

    const hasPlasmidReader = ref(false);

    const handleSaveState = () => {
        const state: tabUpdate = { min: min.value, max: max.value, zoom: zoom.value, selectedGene: selectedGene.value || null }
        saveCurrentTabState(state)
    }

    const addTab = (filePath: string) => {
        const indexToShow = createTab(filePath)
        showTab(indexToShow)
    }

    const addEmptyTab = () => {
        const newTabIndex = createEmptyTab()
        showTab(newTabIndex)
    }

    const deleteTab = (index: number) => {
        const tabToShow = removeTabFromList(index)
        if (tabToShow !== null) {
            if (tabToShow >= 0) showTab(tabToShow)
            else return router.push("/")
        }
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
        handleSaveState()

        window.electronAPI.updateActiveTab(index);
        const activeTab = changeActiveTab(index)

        min.value = activeTab!.min
        max.value = activeTab!.max
        zoom.value = activeTab!.zoom

        if (activeTab!.selectedGene) {
            selectedGene.value = activeTab!.selectedGene;
            isAnyGeneSelected.value = true;
            morphToFocus();
        } else {
            selectedGene.value = null;
            isAnyGeneSelected.value = false;
            morphToNormal()
        }

        setTimeout(() => {
            isSwitchingTab.value = false;
        }, 50);
    }

    const linkPlasmidResults = async (filePath: string): Promise<boolean> => {
        const nucleoidInPlasmidData = await window.electronAPI.countFileLines(filePath);

        if (nucleoidInPlasmidData >= getTotalGenomeLength().value) {
            const reader = new plasmidReaderService(filePath);
            addPlasmidReader(reader);
            hasPlasmidReader.value = true;
            reader.updateData(min.value, max.value);

            return true
        } else {
            return false
        }
    }
    /*
        const combineTabs = (indexToCombine: number) => {        
            const tabToCombine = tabs.value[indexToCombine]
    
            tabToCombine!.isCombined = true;
    
            tabToCombine!.reader.updateTabIndex(activeTab.value)
            showTab(activeTab.value)
        }
    */
    return { addTab, addEmptyTab, showTab, switchTab, deleteTab, linkPlasmidResults, hasPlasmidReader /*combineTabs*/ }
}