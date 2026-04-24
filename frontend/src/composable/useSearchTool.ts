import { computed, type Ref } from 'vue';
import type { Option } from '@/types/contextMenuType';
import { useNavigation } from './useNavigation';

const { getTotalGenomeLength } = useNavigation();

export function useSearchTool(searchQuery: Ref<string>) {
    const highlight = (text: string, query: string) => {
        if (!query) return text;
        return text.replace(query, `<span class="highlight">${query}</span>`);
    };

    const suggestions = computed<Option[]>(() => {
        const query = searchQuery.value.trim();
        const isNumeric = /^\d+$/.test(query);
        const numValue = Number(query);

        if (query.length === 0) {
            return [];
        }

        const list: Option[] = [];

        if (isNumeric) {
            const totalGenome = getTotalGenomeLength().value
            if (numValue <= totalGenome) {
                list.push({
                    label: highlight(`${query} | Position`, query),
                    action: () => console.log("Naviguer vers", query)
                });
            } else {
                list.push({
                    label: highlight(`${totalGenome} | Position (max)`, totalGenome.toString()),
                    action: () => console.log("Naviguer vers", totalGenome)
                });
            }

            if (numValue <= 100) {
                list.push({
                    label: highlight(`${query}% | Filter plasmidic percent`, query),
                    action: () => console.log("Filtrer ID", query)
                });
            }
        }

        return list;
    });

    return {
        suggestions
    };
}