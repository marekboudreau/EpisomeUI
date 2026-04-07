<script setup lang="ts">
import { computed, provide, onMounted, watch } from 'vue';
import { createNavigation, NAV_KEY } from '@/composable/useNavigation';
import { geneReaderService } from '@/services/geneReaderService';
import { getArrowPose } from '@/utils/coordinateMapper';
import GeneArrow from './GeneArrow.vue';
import ScaleBar from './ScaleBar.vue';
import KeyLegend from './keyLegend.vue';
import type { TabState } from '@/types/positionType';

const props = defineProps<{
    tab: TabState
}>();

const nav = createNavigation();
provide(NAV_KEY, nav);
const { min, max, handleHorizontalScroll, handleMousedown, handleDrag, handleMouseup, setTotalGenomeLength,
        isDragging, isCtrlPressed, isShiftPressed, isAnyGeneSelected } = nav;

const genes = computed(() => geneReaderService.genes.value);

onMounted(() => {
    geneReaderService.init(setTotalGenomeLength);
    
    if (props.tab.filePath) {
        geneReaderService.start(props.tab.filePath, props.tab.min, props.tab.max);
    }

    nav.min.value = props.tab.min;
    nav.max.value = props.tab.max;
    nav.zoom.value = props.tab.zoom;
    nav.selectedGene.value = props.tab.selectedGene;
});

watch([min, max], () => {
    geneReaderService.updateGenes(min.value, max.value);
});
</script>

<template>
    <div class="container" :class="{'is-dragging': isDragging}" 
         @wheel="handleHorizontalScroll" @mousedown="handleMousedown" 
         @mousemove="handleDrag" @mouseup="handleMouseup" @mouseleave="handleMouseup">
        
        <div class="viewer-area">
            <div class="arrow-container">
                <div v-for="gene in genes" :key="`${gene.name}-${gene.firstNucleoid}`">
                    <GeneArrow :gene="gene" :range-max="max" :range-min="min" 
                               :left-pos="getArrowPose(gene.firstNucleoid, min, max)" 
                               :is-any-gene-selected="isAnyGeneSelected"/>
                </div>  
            </div>
            <ScaleBar :genes="genes" :min="min" :max="max" :is-gene-selected="isAnyGeneSelected"/>
        </div>
        <KeyLegend :is-ctrl-pressed="isCtrlPressed" :is-shift-pressed="isShiftPressed"/>
    </div>
</template>