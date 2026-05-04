import { computed, type Ref } from 'vue';
import type { Option } from '@/types/contextMenuType';
import { useNavigation } from './useNavigation';
import { useTabStore } from '@/stores/tabStore';
import { useTabs } from './useTabs';

export function useSearchTool(searchQuery: Ref<string>) {
    const { getTotalGenomeLength, goToPose, min, max } = useNavigation();
    const { applyPlasmidFilter, clearPlasmidFilter, activePlasmidFilterPercent } = useTabStore();
    const { hasPlasmidReader } = useTabs();

    const highlight = (text: string, query: string) => {
        if (!query) return text;
        return text.replace(query, `<span class="highlight">${query}</span>`);
    };

    const suggestions = computed<Option[]>(() => {
        const query = searchQuery.value.trim();
        const isNumeric = /^\d+$/.test(query);
        const numQuery = Number(query);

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
        if (isNumeric) {
            const totalGenome = getTotalGenomeLength().value
            if (numQuery <= totalGenome) {
                list.push({
                    label: highlight(`${query} | Position`, query),
                    action: () => goToPose(numQuery)
                });
            } else {
                list.push({
                    label: highlight(`${totalGenome} | Position (max)`, totalGenome.toString()),
                    action: () => goToPose(totalGenome)
                });
            }

            if (numQuery <= 100 && hasPlasmidReader.value) {
                list.push({
                    label: highlight(`${query}% | Filter plasmidic percent`, query),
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