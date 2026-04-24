import { ref } from 'vue';
import type { Option } from '@/types/contextMenuType';

export function useSearchTool() {
    const suggestions = ref<Option[]>([]);

    const updateSuggestions = (searchQuery: string) => {
        const isNumeric = /^\d+$/.test(searchQuery);

        if (searchQuery.length > 0) {
            if (isNumeric) {
                suggestions.value = [
                    { label: `No.${searchQuery} | Position`, action: () => console.log("Naviguer vers", searchQuery) },
                    { label: `${searchQuery}% | Filter plasmidic percent`, action: () => console.log("Filtrer ID", searchQuery) },
                    { label: `test:  ${searchQuery}`, action: () => console.log("Naviguer vers", searchQuery) },
                ];
            }
        } else {
            suggestions.value = [];
        }
    }

    return {
        updateSuggestions,
        suggestions
    }
}