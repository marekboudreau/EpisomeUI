import { computed, ref, type Ref } from 'vue';
import type { Option } from '@/types/contextMenuType';
import { useNavigation } from './useNavigation';
import { useTabStore } from '@/stores/tabStore';
import { useFilters } from './useFilters';
import { useSectionJump } from './useSectionJump';

export function useSearchTool(searchQuery: Ref<string>) {
    const { getTotalGenomeLength, goToPose, focus, min, max } = useNavigation();
    const { applyPlasmidFilter, clearPlasmidFilter, clearLengthFilter, applyLengthFilter, applyMaxLengthFilter, clearMaxLengthFilter, activePlasmidFilterPercent, activePlasmidFilterMaxPercent, hasPlasmidReader, activePlasmidData, activeLengthFilter, activeMaxLengthFilter, activeTab, tabs } = useTabStore();
    const { addFilter, hasFilter } = useFilters();
    const { jumpForward } = useSectionJump();
    const invalidLocusTag = ref<string | null>(null);
    let resetInvalidLocusTagTimer: ReturnType<typeof setTimeout> | null = null;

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
        const currentTab = tabs.value[activeTab.value];

        if (query && currentTab?.filePath) {
            list.push({
                label: highlight(`${query} | Locus_tag`, query),
                isError: invalidLocusTag.value === query,
                action: async () => {
                    const gene = await window.electronAPI.findGeneByLocusTag(currentTab.filePath!, query);
                    if (gene) {
                        focus(gene.firstNucleoid, gene.lastNucleoid, gene);
                        return true;
                    }

                    invalidLocusTag.value = query;
                    if (resetInvalidLocusTagTimer) clearTimeout(resetInvalidLocusTagTimer);
                    resetInvalidLocusTagTimer = setTimeout(() => {
                        if (invalidLocusTag.value === query) invalidLocusTag.value = null;
                    }, 1000);
                    return false;
                }
            });
        }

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

                if (activeLengthFilter.value === null) {
                    list.push({
                        label: highlight(`> ${numQuery} | length`, numericPart),
                        action: () => {
                            applyLengthFilter(numQuery, min.value, max.value, () => {
                                jumpForward();
                            })
                            addFilter({
                                id: 'gene-length',
                                label: `✕ > ${numQuery} | Gene length filter`,
                                onRemove: () => clearLengthFilter(min.value, max.value)
                            });
                        }
                    });
                }

                if (activeMaxLengthFilter.value === null) {
                    list.push({
                        label: highlight(`< ${numQuery} | length`, numericPart),
                        action: () => {
                            applyMaxLengthFilter(numQuery, min.value, max.value, () => {
                                jumpForward();
                            })
                            addFilter({
                                id: 'gene-max-length',
                                label: `✕ < ${numQuery} | Gene length filter`,
                                onRemove: () => clearMaxLengthFilter(min.value, max.value)
                            });
                        }
                    });
                }
            }

            if (numQuery <= 100 && hasPlasmidReader.value && activePlasmidData.value.length > 0 && activePlasmidFilterPercent.value === null) {
                list.push({
                    label: highlight(`> ${numQuery}% | Filter plasmidic percent`, numericPart),
                    action: () => {
                        applyPlasmidFilter(numQuery, null, min.value, max.value, () => {
                            jumpForward();
                        });
                        addFilter({
                            id: 'plasmid-min-percent',
                            label: `✕ > ${numQuery}% | Filter plasmidic percent`,
                            onRemove: () => clearPlasmidFilter('above', min.value, max.value)
                        });
                    }
                });
            }

            if (numQuery <= 100 && hasPlasmidReader.value && activePlasmidData.value.length > 0 && activePlasmidFilterMaxPercent.value === null) {
                list.push({
                    label: highlight(`< ${numQuery}% | Filter plasmidic percent`, numericPart),
                    action: () => {
                        applyPlasmidFilter(null, numQuery, min.value, max.value, () => {
                            jumpForward();
                        });
                        addFilter({
                            id: 'plasmid-max-percent',
                            label: `✕ < ${numQuery}% | Filter plasmidic percent`,
                            onRemove: () => clearPlasmidFilter('under', min.value, max.value)
                        });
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