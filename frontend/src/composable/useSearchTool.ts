import { computed, type Ref } from 'vue';
import type { Option } from '@/types/contextMenuType';
import { useNavigation } from './useNavigation';
import { useTabStore } from '@/stores/tabStore';

export function useSearchTool(searchQuery: Ref<string>) {
    const { getTotalGenomeLength, goToPose, min, max } = useNavigation();
    const { applyPlasmidFilter, clearPlasmidFilter, activePlasmidFilterPercent, hasPlasmidReader } = useTabStore();

    const highlight = (text: string, query: string) => {
        if (!query) return text;
        return text.replace(query, `<span class="highlight">${query}</span>`);
    };

    const suggestions = computed<Option[]>(() => {
        const query = searchQuery.value.trim();

        if (query.length === 0) {
            if (activePlasmidFilterPercent.value !== null) {
                return [{
                    label: `✕ Clear filter (${activePlasmidFilterPercent.value}%)`,
                    action: () => {
                        clearPlasmidFilter(min.value, max.value);
                    }
                }];
            }
            return [];
        }

        const list: Option[] = [];
        const isPercent = query.endsWith('%');
        const numericPart = isPercent ? query.slice(0, -1) : query;
        const isNumeric = /^\d+$/.test(numericPart);
        const numQuery = Number(numericPart);

        if (isNumeric) {
            const totalGenome = getTotalGenomeLength().value;

            if (!isPercent) {
                if (numQuery <= totalGenome) {
                    list.push({
                        label: highlight(`${numQuery} | Position`, numericPart),
                        action: () => goToPose(numQuery)
                    });
                } else {
                    list.push({
                        label: highlight(`${totalGenome} | Position (max)`, totalGenome.toString()),
                        action: () => goToPose(totalGenome)
                    });
                }
            }

            if (numQuery <= 100 && hasPlasmidReader.value) {
                list.push({
                    label: highlight(`${numQuery}% | Filter plasmidic percent`, numericPart),
                    action: () => { applyPlasmidFilter(numQuery, min.value, max.value); }
                });
            }
        }

        return list;
    });

    return {
        suggestions
    };
}