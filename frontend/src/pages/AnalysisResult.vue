<script setup lang="ts">
import ScaleBar from '@/components/ScaleBar.vue';
import { useNavigation } from '../composable/useNavigation';
import { getArrowPose } from '@/utils/coordinateMapper';
import KeyLegend from '@/components/keyLegend.vue';
import TabBar from '@/components/TabBar.vue';
import Homepage from './Homepage.vue';
import { useTabStore } from '@/stores/tabStore';
import GeneArrow from '@/components/GeneArrow.vue'
import SearchButton from '@/components/SearchButton.vue';
import PlasmidGraph from '@/components/PlasmidGraph.vue';
import { useWindowSize } from '@/composable/useWindowSize';
import { ref, watch } from 'vue';
import type { Gene } from '@/types/geneType';
import GeneLayer from '@/components/GeneLayer.vue';
import alertBox from '@/components/alertBox.vue';
import SectionJumpButton from '@/components/SectionJumpButton.vue';

const { width: windowWidth } = useWindowSize();
const { min, max, handleHorizontalScroll, isCtrlPressed, handleDrag, handleMousedown, handleMouseup, isFocusing, isDragging, isShiftPressed, isAnyGeneSelected, selectedGene } = useNavigation();
const { isCurrentTabDefined, layersToShow, activeTab, refreshCounter, hasActiveFilters } = useTabStore()

const alertMessage = ref<string | null>(null);
const activeArrows = ref<Gene[]>([]);

watch(refreshCounter, () => {
    if (isAnyGeneSelected.value) return
    activeArrows.value = [];
});

const handleSelectFromLayer = (gene: Gene) => {
    if (!activeArrows.value.find(activeGene => activeGene.firstNucleoid === gene.firstNucleoid && activeGene.lastNucleoid === gene.lastNucleoid)) {
        activeArrows.value.push(gene);
    }
}

watch(selectedGene, (gene) => {
    if (gene) handleSelectFromLayer(gene);
});

const handleRemoveArrow = (gene: Gene) => {
    if (isAnyGeneSelected.value) return
    activeArrows.value = activeArrows.value.filter(g => g.id !== gene.id);
}
</script>

<template>
    <div class="page-wrapper">
        <alertBox class="alert-box" v-if="alertMessage" :alert-message="alertMessage"
            @close-alert="alertMessage = null" />
        <TabBar v-model="activeTab" />

        <div class="main-content">
            <div v-if="isCurrentTabDefined" class="container"
                :class="{ 'is-dragging': isDragging, 'is-focus-mode': isAnyGeneSelected }"
                @wheel="handleHorizontalScroll" @mousedown="handleMousedown" @mousemove="handleDrag"
                @mouseup="handleMouseup" @mouseleave="handleMouseup">

                <PlasmidGraph @show-alert-box="alertMessage = $event" class="graph-zone" />

                <div class="viewer-area">
                    <template v-for="tab in layersToShow" :key="tab.id + refreshCounter" v-if="!isAnyGeneSelected">
                        <div class="arrow-container">
                            <GeneLayer :genes="tab.reader.genes.value" :min="min" :max="max"
                                :selected-gene-ids="activeArrows.map(g => g.id)"
                                @select="(gene: Gene) => handleSelectFromLayer(gene)" />
                        </div>
                    </template>

                    <template v-for="gene in activeArrows" :key="gene.id">
                        <GeneArrow :gene="gene" :range-max="max" :range-min="min"
                            :left-pos="getArrowPose(gene.firstNucleoid, min, max)"
                            :is-any-gene-selected="isAnyGeneSelected" @mouse-leave="handleRemoveArrow(gene)" />
                    </template>

                    <ScaleBar />
                </div>

                <KeyLegend :is-ctrl-pressed="isCtrlPressed" :is-shift-pressed="isShiftPressed" />
                <SearchButton v-if="!isAnyGeneSelected" class="search-button" />

                <div v-if="hasActiveFilters" class="navigationButtons">
                    <SectionJumpButton :is-previous-button="true" />
                    <SectionJumpButton :is-previous-button="false" />
                </div>
            </div>
            <div v-else class="container">
                <Homepage />
            </div>
        </div>
    </div>
</template>

<style>
.page-wrapper {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;

    min-height: 400px;
    min-width: 500px;
    overflow: hidden;
}

.main-content {
    flex: 1;
    width: 100%;
    overflow-y: auto;
    overflow-x: hidden;
    position: relative;
}

.container {
    position: relative;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    box-sizing: border-box;
}

.container.is-focus-mode {
    min-height: 800px;
}

.container.is-dragging {
    user-select: none;
    -webkit-user-select: none;
    cursor: grabbing !important;
}

.graph-zone {
    top: 50%;
    transform: v-bind("isAnyGeneSelected ? 'translateY(-480px)' : 'translateY(-50%)'");
    transition: transform 0.5s ease-in-out;

    pointer-events: none;
}

.viewer-area {
    position: relative;
    width: 100%;
    height: 100px;
    pointer-events: none;
}

.arrow-container {
    position: absolute;
    display: flex;
    flex-direction: row;
    width: 100%;
    top: 50%;
    transform: translateY(-50%);
    pointer-events: none;
}

.arrow-container>div {
    position: absolute;
}

.alert-box {
    z-index: 1000;
}

.navigationButtons {
    position: absolute;
    display: flex;
    flex-direction: row;
    gap: 12px;
    top: 80%;
    left: 50%;
    transform: translateX(-50%);
}
</style>
