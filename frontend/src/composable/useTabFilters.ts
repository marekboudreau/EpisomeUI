import { tabs, activeTab, refreshCounter, filterState, setupFilterListener } from "../stores/tabState";
import type { PlasmidRegion, PlasmidData } from "@/types/geneType";
import { computed } from "vue";
import { useFilters } from "./useFilters";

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

    const activeLengthFilter = computed<number | null>(() => {
        const active = tabs.value[activeTab.value];
        if (!active) return null;
        return active.lengthFilter;
    });

    const activeMaxLengthFilter = computed<number | null>(() => {
        const active = tabs.value[activeTab.value];
        if (!active) return null;
        return active.maxLengthFilter;
    });

    const hasActiveFilters = computed(() => {
        return activePlasmidFilterPercent.value !== null ||
            activePlasmidFilterMaxPercent.value !== null ||
            activeLengthFilter.value !== null ||
            activeMaxLengthFilter.value !== null;
    });

    const applyLengthFilter = (length: number, currentMin: number, currentMax: number, onComplete?: () => void) => {
        setupFilterListener();
        const tab = tabs.value[activeTab.value];
        if (!tab || !tab.filePath) return;

        tab.lengthFilter = length;
        tab.reader.setLengthFilter(length);
        tab.reader.clearGenes();
        refreshCounter.value++;

        const requestId = Date.now();
        filterState.value.pendingRequestId = requestId;
        filterState.value.pendingCallback = (regions: PlasmidRegion[]) => {
            tab.plasmidFilterRegions = regions;
            tab.currentFilteredRegionIndex = -1;
            tab.reader.start(tab.filePath!, currentMin, currentMax);
            refreshCounter.value++;
            if (onComplete) onComplete();
        };

        window.electronAPI.sendApplyLengthFilter(tab.filePath, length, tab.maxLengthFilter, requestId);
    }

    const applyMaxLengthFilter = (length: number, currentMin: number, currentMax: number, onComplete?: () => void) => {
        setupFilterListener();
        const tab = tabs.value[activeTab.value];
        if (!tab || !tab.filePath) return;

        tab.maxLengthFilter = length;
        tab.reader.setMaxLengthFilter(length);
        tab.reader.clearGenes();
        refreshCounter.value++;

        const requestId = Date.now();
        filterState.value.pendingRequestId = requestId;
        filterState.value.pendingCallback = (regions: PlasmidRegion[]) => {
            tab.plasmidFilterRegions = regions;
            tab.currentFilteredRegionIndex = -1;
            tab.reader.start(tab.filePath!, currentMin, currentMax);
            refreshCounter.value++;
            if (onComplete) onComplete();
        };

        window.electronAPI.sendApplyLengthFilter(tab.filePath, tab.lengthFilter, length, requestId);
    }

    const clearLengthFilter = (currentMin: number, currentMax: number) => {
        setupFilterListener();
        const tab = tabs.value[activeTab.value];
        if (!tab || !tab.filePath) return;

        tab.lengthFilter = null;
        tab.reader.setLengthFilter(null);
        tab.reader.clearGenes();
        refreshCounter.value++;

        if (tab.maxLengthFilter !== null) {
            const requestId = Date.now();
            filterState.value.pendingRequestId = requestId;
            filterState.value.pendingCallback = (regions: PlasmidRegion[]) => {
                tab.plasmidFilterRegions = regions;
                tab.currentFilteredRegionIndex = -1;
                tab.reader.start(tab.filePath!, currentMin, currentMax);
                refreshCounter.value++;
            };
            window.electronAPI.sendApplyLengthFilter(tab.filePath, null, tab.maxLengthFilter, requestId);
        } else {
            tab.plasmidFilterRegions = [];
            tab.reader.start(tab.filePath, currentMin, currentMax);
            refreshCounter.value++;
        }
    }

    const clearMaxLengthFilter = (currentMin: number, currentMax: number) => {
        setupFilterListener();
        const tab = tabs.value[activeTab.value];
        if (!tab || !tab.filePath) return;

        tab.maxLengthFilter = null;
        tab.reader.setMaxLengthFilter(null);
        tab.reader.clearGenes();
        refreshCounter.value++;

        if (tab.lengthFilter !== null) {
            const requestId = Date.now();
            filterState.value.pendingRequestId = requestId;
            filterState.value.pendingCallback = (regions: PlasmidRegion[]) => {
                tab.plasmidFilterRegions = regions;
                tab.currentFilteredRegionIndex = -1;
                tab.reader.start(tab.filePath!, currentMin, currentMax);
                refreshCounter.value++;
            };
            window.electronAPI.sendApplyLengthFilter(tab.filePath, tab.lengthFilter, null, requestId);
        } else {
            tab.plasmidFilterRegions = [];
            tab.reader.start(tab.filePath, currentMin, currentMax);
            refreshCounter.value++;
        }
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

    const { addFilter, clearFilters } = useFilters();

    const syncFilters = (currentMin: number, currentMax: number) => {
        const tab = tabs.value[activeTab.value];
        if (!tab) return;

        clearFilters();

        if (tab.plasmidFilterPercent !== null) {
            addFilter({
                id: 'plasmid-min-percent',
                label: `✕ > ${tab.plasmidFilterPercent}% | Filter plasmidic percent`,
                onRemove: () => clearPlasmidFilter('above', currentMin, currentMax)
            });
        }

        if (tab.plasmidFilterMaxPercent !== null) {
            addFilter({
                id: 'plasmid-max-percent',
                label: `✕ < ${tab.plasmidFilterMaxPercent}% | Filter plasmidic percent`,
                onRemove: () => clearPlasmidFilter('under', currentMin, currentMax)
            });
        }

        if (tab.lengthFilter !== null) {
            addFilter({
                id: 'gene-length',
                label: `✕ > ${tab.lengthFilter} | Gene length filter`,
                onRemove: () => clearLengthFilter(currentMin, currentMax)
            });
        }

        if (tab.maxLengthFilter !== null) {
            addFilter({
                id: 'gene-max-length',
                label: `✕ < ${tab.maxLengthFilter} | Gene length filter`,
                onRemove: () => clearMaxLengthFilter(currentMin, currentMax)
            });
        }
    };

    return {
        activePlasmidData,
        activePlasmidFilterPercent,
        activePlasmidFilterMaxPercent,
        activeLengthFilter,
        activeMaxLengthFilter,
        hasPlasmidReader,
        applyPlasmidFilter,
        applyLengthFilter,
        applyMaxLengthFilter,
        clearPlasmidFilter,
        clearLengthFilter,
        clearMaxLengthFilter,
        getPlasmidFilterRegions,
        setCurrentFilterRegionIndex,
        getCurrentFilterRegionIndex,
        hasActiveFilters,
        syncFilters
    }
}
