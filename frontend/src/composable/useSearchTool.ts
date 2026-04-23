import { ref } from 'vue';
import type { Option } from '@/types/contextMenuType';

export function useSearchTool() {
    const suggestions = ref<Option[]>([]);

    const updateSuggestions = (searchQuery: string) => {
        const isNumeric = /^\d+$/.test(searchQuery);

        if (searchQuery.length > 0) {
            if (isNumeric) {
                suggestions.value = [
                    { label: `Go to position:  ${searchQuery}`, action: () => console.log("Naviguer vers", searchQuery) },
                    { label: `show genes with more than ${searchQuery}% plasmidic value`, action: () => console.log("Filtrer ID", searchQuery) }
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