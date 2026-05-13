import { ref, computed } from "vue";
import type { TabState } from "@/types/positionType";
import type { PlasmidRegion } from "@/types/geneType";

export const tabs = ref<TabState[]>([]);
export const activeTab = ref<number>(0);
export const refreshCounter = ref(0);

export const filterState = ref({
    listenerSetup: false,
    pendingRequestId: 0,
    pendingCallback: null as ((regions: PlasmidRegion[]) => void) | null
});

export function setupFilterListener() {
    if (filterState.value.listenerSetup) return;
    filterState.value.listenerSetup = true;
    window.electronAPI.onPlasmidFilterRegions((data: { regions: readonly PlasmidRegion[], requestId: number }) => {
        if (data.requestId === filterState.value.pendingRequestId && filterState.value.pendingCallback) {
            filterState.value.pendingCallback([...data.regions]);
            filterState.value.pendingCallback = null;
        }
    });
}
