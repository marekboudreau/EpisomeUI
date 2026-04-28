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

const { width: windowWidth } = useWindowSize();
const { min, max, handleHorizontalScroll, isCtrlPressed, handleDrag, handleMousedown, handleMouseup, isDragging, isShiftPressed, isAnyGeneSelected} = useNavigation();
const {isCurrentTabDefined, layersToShow, activeTab} = useTabStore()

const getVisibleGenes = (genes: any[]) => {
    if (!genes || genes.length === 0) return [];
    const buffer = (max.value - min.value) * 0.05; // 5% margin
    const visibleMin = min.value - buffer;
    const visibleMax = max.value + buffer;

    // Fast binary search to find approximate start index (O(log N))
    let low = 0;
    let high = genes.length - 1;
    let startIndex = 0;

    while (low <= high) {
        const mid = (low + high) >>> 1;
        // Genes can overlap, so we subtract a safe maximum length (e.g. 50,000) 
        // to ensure we don't skip genes that start before visibleMin but end inside the viewport
        if (genes[mid].firstNucleoid < visibleMin - 50000) { 
            low = mid + 1;
        } else {
            startIndex = mid;
            high = mid - 1;
        }
    }

    const result = [];
    // Early exit loop (O(K) where K is number of visible genes)
    for (let i = startIndex; i < genes.length; i++) {
        const gene = genes[i];
        if (gene.firstNucleoid > visibleMax) break; // Array is sorted, we can safely stop
        if (gene.lastNucleoid >= visibleMin) result.push(gene);
    }
    
    return result;
}
</script>

<template>
    <div class="page-wrapper">
        <TabBar v-model="activeTab"/>

        <div v-if="isCurrentTabDefined" class="container" :class="{'is-dragging': isDragging}" @wheel="handleHorizontalScroll" @mousedown="handleMousedown" @mousemove="handleDrag" @mouseup="handleMouseup" @mouseleave="handleMouseup">
            
            <PlasmidGraph class="graph-zone"/>

            <div class="viewer-area">
                <template v-for="tab in layersToShow" :key="tab.id">
                    <div class="arrow-container">
                        <div v-for="gene in getVisibleGenes(tab.reader.genes.value)" :key="`${gene.type}-${gene.firstNucleoid}-${gene.lastNucleoid}-${gene.name}`" style="position: absolute; width: 100%; left: 0;">
                            <GeneArrow :gene="gene" :range-max="max" :range-min="min" :left-pos="getArrowPose(gene.firstNucleoid, min, max)" :is-any-gene-selected="isAnyGeneSelected"/>
                        </div>  
                    </div>
                </template>
                <ScaleBar/>
            </div>

            <KeyLegend :is-ctrl-pressed="isCtrlPressed" :is-shift-pressed="isShiftPressed"/>
            <SearchButton class="search-button"/>
        </div>
        <div v-else class="container">
            <Homepage/>
        </div>
    </div>
</template>
<style>
.page-wrapper{
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;

    min-height: 400px;
    min-width: 500px;
}
.container{
    position: relative;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center; 
    box-sizing: border-box;
}
.container.is-dragging {
    user-select: none;
    -webkit-user-select: none;
    cursor: grabbing !important;
}

.graph-zone {
    top: 50%;
    transform: translateY(-50%);
    
    pointer-events: none; 
}

.viewer-area {
    position: relative;
    width: 100%;
    height: 100px;
}
.arrow-container{
    position: absolute;
    display: flex;
    flex-direction: row;
    width: 100%;
    top: 50%; 
    transform: translateY(-50%);
}
.arrow-container > div {
    position: absolute;
}
</style>
