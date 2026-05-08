import { readonly, ref } from "vue";
import { useTabStore } from "../stores/tabStore";
import { useNavigation } from "./useNavigation";

const appliedFilters = ref<string[]>([]);

export function useFilters() {
    const { clearPlasmidFilter } = useTabStore();
    const { min, max } = useNavigation();

    const addToFilters = (filter: string) => {
        const formattedFilter = `✕ ${filter}`;
        if (!appliedFilters.value.includes(formattedFilter)) {
            appliedFilters.value.push(formattedFilter);
        }
    }

    const removeFromFilters = (filter: string) => {
        if (filter.includes('Filter plasmidic percent')) {
            const filterType = filter.includes('> ') ? 'above' : 'under';
            clearPlasmidFilter(filterType, min.value, max.value);
        }
        appliedFilters.value = appliedFilters.value.filter(item => item !== filter)
    }

    return { addToFilters, removeFromFilters, appliedFilters: readonly(appliedFilters) }
}