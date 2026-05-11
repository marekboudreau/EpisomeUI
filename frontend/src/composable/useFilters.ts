import { readonly, ref } from "vue";
import type { FilterEntry } from "@/types/filterType";

const appliedFilters = ref<FilterEntry[]>([]);

export function useFilters() {

    const addFilter = (filter: FilterEntry) => {
        if (!appliedFilters.value.some(f => f.id === filter.id)) {
            appliedFilters.value.push(filter);
        }
    }

    const removeFilter = (id: string) => {
        const filter = appliedFilters.value.find(f => f.id === id);
        if (filter) {
            filter.onRemove();
            appliedFilters.value = appliedFilters.value.filter(f => f.id !== id);
        }
    }

    const hasFilter = (id: string): boolean => {
        return appliedFilters.value.some(f => f.id === id);
    }

    const clearFilters = () => {
        appliedFilters.value = [];
    }

    return { addFilter, removeFilter, hasFilter, clearFilters, appliedFilters: readonly(appliedFilters) }
}