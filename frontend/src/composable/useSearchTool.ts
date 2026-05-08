import { computed, ref, type Ref } from 'vue';
import type { Option } from '@/types/contextMenuType';
import { useNavigation } from './useNavigation';
import { useTabStore } from '@/stores/tabStore';
import { useFilters } from './useFilters';
import { useSectionJump } from './useSectionJump';

export function useSearchTool(searchQuery: Ref<string>) {
    const { getTotalGenomeLength, goToPose, min, max } = useNavigation();
    const { applyPlasmidFilter, clearPlasmidFilter, activePlasmidFilterPercent, activePlasmidFilterMaxPercent, hasPlasmidReader } = useTabStore();
    const { addToFilters } = useFilters();
    const { jumpForward } = useSectionJump();

    const highlight = (text: string, query: string) => {
        if (!query) return text;
        return text.replace(query, `<span class="highlight">${query}</span>`);
    };

    const suggestions = computed<Option[]>(() => {
        const query = searchQuery.value.trim();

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

            if (numQuery <= 100 && hasPlasmidReader.value && activePlasmidFilterPercent.value === null) {
                list.push({
                    label: highlight(`> ${numQuery}% | Filter plasmidic percent`, numericPart),
                    action: () => { 
                        applyPlasmidFilter(numQuery, null, min.value, max.value, () => {
                            jumpForward();
                        }); 
                        addToFilters(`> ${numQuery}% | Filter plasmidic percent`);
                    }
                });
            }

            if (numQuery <= 100 && hasPlasmidReader.value && activePlasmidFilterMaxPercent.value === null) {
                list.push({
                    label: highlight(`< ${numQuery}% | Filter plasmidic percent`, numericPart),
                    action: () => { 
                        applyPlasmidFilter(null, numQuery, min.value, max.value, () => {
                            jumpForward();
                        }); 
                        addToFilters(`< ${numQuery}% | Filter plasmidic percent`);
                    }
                });
            }
        }

        return list;
    });

    return {
        suggestions
    };
}