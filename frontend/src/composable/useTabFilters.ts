import { tabs, activeTab, refreshCounter, filterState, setupFilterListener } from "../stores/tabState";
import type { PlasmidRegion, PlasmidData } from "@/types/geneType";
import { computed } from "vue";

export function useTabFilters() {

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

    const activePlasmidData = computed<PlasmidData[]>(() => {
        const active = tabs.value[activeTab.value];
        if (!active || !active.plasmidDataReader) return [];
        return [...active.plasmidDataReader.data.value];
    });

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
        filterState.value.pendingRequestId = requestId;

        filterState.value.pendingCallback = (regions: PlasmidRegion[]) => {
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

    const applyLengthFilter = (length: number) => {
        
    }

    const clearPlasmidFilter = (filterType: 'above' | 'under' | 'all', currentMin: number, currentMax: number) => {
        const tab = tabs.value[activeTab.value];
        if (!tab || !tab.filePath) return;

        if (filterType === 'above' || filterType === 'all') tab.plasmidFilterPercent = null;
        if (filterType === 'under' || filterType === 'all') tab.plasmidFilterMaxPercent = null;

        const remainingMin = tab.plasmidFilterPercent;
        const remainingMax = tab.plasmidFilterMaxPercent;

        if (remainingMin !== null || remainingMax !== null) {
            setupFilterListener();
            const plasmidPath = tab.plasmidDataReader?.getFilePath();
            if (plasmidPath) {
                tab.reader.clearGenes();
                refreshCounter.value++;

                const requestId = Date.now();
                filterState.value.pendingRequestId = requestId;
                filterState.value.pendingCallback = (regions: PlasmidRegion[]) => {
                    tab.plasmidFilterRegions = regions;
                    tab.currentFilteredRegionIndex = -1;
                    tab.reader.setFilterRegions(regions);
                    tab.reader.start(tab.filePath!, currentMin, currentMax);
                    refreshCounter.value++;
                };
                window.electronAPI.sendApplyPlasmidFilter(plasmidPath, remainingMin, remainingMax, requestId);
            }
        } else {
            tab.plasmidFilterRegions = [];
            tab.reader.setFilterRegions(null);
            tab.reader.start(tab.filePath, currentMin, currentMax);
            refreshCounter.value++;
        }
    };

    const clearLengthFilter = () => {
        //TODO
    }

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
        applyPlasmidFilter,
        applyLengthFilter,
        clearPlasmidFilter,
        clearLengthFilter,
        getPlasmidFilterRegions,
        setCurrentFilterRegionIndex,
        getCurrentFilterRegionIndex
    }
}
