import { INITIAL_GENE_RANGE } from "@/constants";
import { geneReaderService } from "@/services/geneReaderService";
import { plasmidReaderService } from "@/services/plasmidReaderService";
import type { TabState, tabUpdate } from "@/types/positionType";
import type { PlasmidData, PlasmidRegion } from "@/types/geneType";
import { computed, markRaw, readonly, ref, shallowRef } from "vue";
import { useNavigation } from "@/composable/useNavigation";



const ALLOWED_FILE_EXTENSIONS = ['gbff', 'gff3', 'gbk']

const tabs = ref<TabState[]>([]);
const activeTab = ref<number>(0);
const refreshCounter = ref(0);

const isCurrentTabDefined = computed(() => {
    if (!activeTab) return
    if (tabs.value[activeTab.value]?.filePath == null) return false
    else return true
})

const layersToShow = computed(() => {
    const active = tabs.value[activeTab.value];
    if (!active) return [];

    const combinedTabs = tabs.value.filter((tab, index) =>
        tab.isCombined && index !== activeTab.value
    );
    return [active, ...combinedTabs];
})

const activePlasmidData = computed<PlasmidData[]>(() => {
    const active = tabs.value[activeTab.value];
    if (!active || !active.plasmidDataReader) return [];
    return [...active.plasmidDataReader.data.value];
});

const activePlasmidFilterPercent = computed<number | null>(() => {
    const active = tabs.value[activeTab.value];
    if (!active) return null;
    return active.plasmidFilterPercent;
});

const activePlasmidFilterMaxPercent = computed<number | null>(() => {
    const active = tabs.value[activeTab.value];
    if (!active) return null;
    return active.plasmidFilterMaxPercent;
});

const hasPlasmidReader = computed(() => {
    const active = tabs.value[activeTab.value];
    return !!active?.plasmidDataReader;
});

let filterListenerSetup = false;
let pendingFilterRequestId = 0;
let pendingFilterCallback: ((regions: PlasmidRegion[]) => void) | null = null;

function setupFilterListener() {
    if (filterListenerSetup) return;
    filterListenerSetup = true;
    window.electronAPI.onPlasmidFilterRegions((data: { regions: PlasmidRegion[], requestId: number }) => {
        if (data.requestId === pendingFilterRequestId && pendingFilterCallback) {
            pendingFilterCallback(data.regions);
            pendingFilterCallback = null;
        }
    });
}

export function useTabStore() {

    const getFileName = (filepath: string) => {
        const baseName = filepath.split('/').pop() || '';
        const name = baseName.replace(/\.[^/.]+$/, "");

        const existingNames = tabs.value.filter((t): t is TabState => t !== null).map(t => t.name);
        if (!existingNames.includes(name)) {
            return name
        } else {
            let counter = 1;

            while (existingNames.includes(`${name} (${counter})`)) {
                counter++
            }
            return `${name} (${counter})`
        }
    }

    const saveCurrentTabState = (state: tabUpdate) => {
        const tab = tabs.value[activeTab.value]
        if (!tab) return

        tabs.value[activeTab.value] = {
            ...tab,
            ...state
        };
    }

    const createTab = (filePath: string): number => {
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
            isCombined: false,
            plasmidFilterPercent: null,
            plasmidFilterMaxPercent: null,
            plasmidFilterRegions: [],
            currentFilteredRegionIndex: -1
        };

        if (emptyTabIndex !== -1) {
            tabs.value[emptyTabIndex] = newTab;
        } else {
            tabs.value.push(newTab);
        }
        return targetIndex
    }

    const createEmptyTab = () => {
        tabs.value.push({
            id: crypto.randomUUID(),
            min: 0,
            max: INITIAL_GENE_RANGE,
            zoom: INITIAL_GENE_RANGE,
            selectedGene: null,
            filePath: null,
            name: "New tab",
            reader: markRaw(new geneReaderService(tabs.value.length)),
            isCombined: false,
            plasmidFilterPercent: null,
            plasmidFilterMaxPercent: null,
            plasmidFilterRegions: [],
            currentFilteredRegionIndex: -1
        })
        return tabs.value.length - 1
    }

    const removeTabFromList = (index: number): number | null => {
        const tabToDelete = tabs.value[index];
        if (tabToDelete) {
            tabToDelete.reader.clear();
        }

        tabs.value.splice(index, 1)

        if (tabs.value.length === 0) return -1; //vide: ramener au menu

        if (activeTab.value === index) {
            return (Math.max(0, index - 1))
        } else {
            return null
        }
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
    let finalUpdateTimeout: any = null;

    const updateGenesFromActiveTab = (min: number, max: number, isFocused = false) => {
        tabs.value.forEach((tab, index) => {
            if (tab.isCombined || index === activeTab.value) {
                tab.reader.updateGenes(min, max);

                if (tab.plasmidDataReader) {
                    const maxPoints = isFocused ? 1000 : 400;
                    tab.plasmidDataReader!.updateData(min, max, maxPoints);
                }
            }
        });
        tabs.value.forEach((tab, index) => {
            if ((tab.isCombined || index === activeTab.value) && tab.plasmidDataReader) {
                (tab.plasmidDataReader as any).isWaiting = false;
                const maxPoints = isFocused ? 1000 : 400;
                tab.plasmidDataReader.updateData(min, max, maxPoints);
            }
        });
    };

    const changeActiveTab = (index: number): TabState => {
        activeTab.value = index;
        const tab = tabs.value[activeTab.value]

        if (tab && tab.filePath) {
            if (tab.plasmidFilterRegions.length > 0) {
                tab.reader.setFilterRegions(tab.plasmidFilterRegions);
            } else {
                tab.reader.setFilterRegions(null);
            }

            tabs.value[activeTab.value]!.reader.start(tab!.filePath, tab!.min, tab!.max);
            tab!.reader.updateGenes(tab!.min, tab!.max);
            if (tab.plasmidDataReader) tab.plasmidDataReader.updateData(tab!.min, tab!.max)
        }

        return tabs.value[index] as TabState;
    }

    const getTabNumber = (): number => {
        return tabs.value.length
    }

    const addPlasmidReader = (reader: plasmidReaderService) => {
        const currentTab = tabs.value[activeTab.value];
        if (currentTab) {
            currentTab.plasmidDataReader = markRaw(reader);
        }
    };

    const applyPlasmidFilter = (minPercent: number | null, maxPercent: number | null, currentMin: number, currentMax: number, onComplete?: () => void) => {
        setupFilterListener();
        const tab = tabs.value[activeTab.value];
        if (!tab || !tab.plasmidDataReader || !tab.filePath) return;

        const plasmidPath = tab.plasmidDataReader.getFilePath();
        if (!plasmidPath) return;

        // Merge with existing filters: keep the other filter if only one is being set
        const effectiveMin = minPercent !== null ? minPercent : tab.plasmidFilterPercent;
        const effectiveMax = maxPercent !== null ? maxPercent : tab.plasmidFilterMaxPercent;

        tab.reader.clearGenes();
        refreshCounter.value++;

        const requestId = Date.now();
        pendingFilterRequestId = requestId;

        pendingFilterCallback = (regions: PlasmidRegion[]) => {
            if (minPercent !== null) tab.plasmidFilterPercent = minPercent;
            if (maxPercent !== null) tab.plasmidFilterMaxPercent = maxPercent;
            tab.plasmidFilterRegions = regions;
            tab.currentFilteredRegionIndex = -1;

            tab.reader.setFilterRegions(regions);
            tab.reader.start(tab.filePath!, currentMin, currentMax);
            refreshCounter.value++;

            if (onComplete) onComplete();
        };

        window.electronAPI.sendApplyPlasmidFilter(plasmidPath, effectiveMin, effectiveMax, requestId);
    };

    const clearPlasmidFilter = (filterType: 'above' | 'under' | 'all', currentMin: number, currentMax: number) => {
        const tab = tabs.value[activeTab.value];
        if (!tab || !tab.filePath) return;

        if (filterType === 'above' || filterType === 'all') tab.plasmidFilterPercent = null;
        if (filterType === 'under' || filterType === 'all') tab.plasmidFilterMaxPercent = null;

        const remainingMin = tab.plasmidFilterPercent;
        const remainingMax = tab.plasmidFilterMaxPercent;

        if (remainingMin !== null || remainingMax !== null) {
            // One filter still active — re-run with remaining constraint
            setupFilterListener();
            const plasmidPath = tab.plasmidDataReader?.getFilePath();
            if (plasmidPath) {
                tab.reader.clearGenes();
                refreshCounter.value++;

                const requestId = Date.now();
                pendingFilterRequestId = requestId;
                pendingFilterCallback = (regions: PlasmidRegion[]) => {
                    tab.plasmidFilterRegions = regions;
                    tab.currentFilteredRegionIndex = -1;
                    tab.reader.setFilterRegions(regions);
                    tab.reader.start(tab.filePath!, currentMin, currentMax);
                    refreshCounter.value++;
                };
                window.electronAPI.sendApplyPlasmidFilter(plasmidPath, remainingMin, remainingMax, requestId);
            }
        } else {
            // No filters left — clear everything
            tab.plasmidFilterRegions = [];
            tab.reader.setFilterRegions(null);
            tab.reader.start(tab.filePath, currentMin, currentMax);
            refreshCounter.value++;
        }
    };

    const getPlasmidFilterRegions = (): PlasmidRegion[] => {
        const tab = tabs.value[activeTab.value]
        if (!tab) return []
        return tab.plasmidFilterRegions ?? []
    }

    const setCurrentFilterRegionIndex = (index: number) => {
        const tab = tabs.value[activeTab.value]
        if (!tab) return
        tab.currentFilteredRegionIndex = index
    }
    const getCurrentFilterRegionIndex = (): number => {
        const tab = tabs.value[activeTab.value]
        if (!tab) return -1
        return tab.currentFilteredRegionIndex
    }

    return {
        activePlasmidData,
        activePlasmidFilterPercent,
        activePlasmidFilterMaxPercent,
        hasPlasmidReader,
        refreshCounter,
        layersToShow,
        isCurrentTabDefined,
        activeTab: readonly(activeTab),
        tabs: readonly(tabs),
        changeActiveTab,
        saveCurrentTabState,
        createTab,
        addPlasmidReader,
        createEmptyTab,
        removeTabFromList,
        changeTabOrder,
        updateGenesFromActiveTab,
        getTabNumber,
        applyPlasmidFilter,
        clearPlasmidFilter,
        getPlasmidFilterRegions,
        setCurrentFilterRegionIndex,
        getCurrentFilterRegionIndex
    }
}