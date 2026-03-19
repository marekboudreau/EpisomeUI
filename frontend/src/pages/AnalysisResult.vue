<script setup lang="ts">
import { computed, type ComputedRef, onMounted, onUnmounted, ref, watch } from 'vue';
import GeneArrow from '../components/GeneArrow.vue';
import {geneReaderService} from '@/services/geneReaderService';
import type { Gene } from '@/types/geneType';
import ScaleBar from '@/components/ScaleBar.vue';
import { useNavigation } from '../composable/useNavigation';
import { getArrowPose } from '@/utils/coordinateMapper';

const { min, max, handleHorizontalScroll, isCtrlPressed, handleDrag, handleMousedown, handleMouseup, isDragging, isShiftPressed } = useNavigation();
const genes: ComputedRef<Gene[]> = computed(() => geneReaderService.genes.value);

onMounted(() => {
    geneReaderService.init();
});

watch([min, max], ([newMin, newMax]) => {
    geneReaderService.updateGenes(newMin, newMax);
});
</script>

<template>
    <div class="container" :class="{'is-dragging': isDragging}" @wheel="handleHorizontalScroll" @mousedown="handleMousedown" @mousemove="handleDrag" @mouseup="handleMouseup" @mouseleave="handleMouseup">
        <div class="viewer-area">
            <div class="arrow-container">
                <div v-for="gene in genes" :key="`${gene.firstNucleoid}-${gene.lastNucleoid}`" style="position: absolute; width: 100%; left: 0;">
                    <GeneArrow :gene="gene" :range-max="max" :range-min="min" :left-pos="getArrowPose(gene.firstNucleoid, min, max)"/>
                </div>  
            </div>

            <ScaleBar :genes="genes" :min="min" :max="max"/>
        </div>

        <div class="zoom-helper" v-if="!isCtrlPressed">
            <kbd class="btnPressIcon">Ctrl</kbd> 
            <p>: Zoom</p>
        </div>
        <div class="zoom-helper" v-else-if="!isShiftPressed">
            <kbd class="btnPressIcon">Shift</kbd> 
            <p>: Zoom Speed x 3</p>
        </div>
    </div>
</template>

<style>
.container{
    position: relative;
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center; 
    padding: 0 40px;
    box-sizing: border-box;
}
.container.is-dragging {
    user-select: none;
    -webkit-user-select: none;
    cursor: grabbing !important;
}
.container.is-dragging * {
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

/*Annotation en bas a gauche*/
.zoom-helper{
    position: fixed;   
    bottom: 20px;   
    left: 20px;    
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 5px;
}
.btnPressIcon {    
    border: 1px solid black;
    background-color: var(--light-green-color);
    border-radius: 8px;
    padding: 5px 10px;
}
.zoom-helper p {
    margin: 0;
    display: flex;
    align-items: center;
    line-height: 1;
    font-family: sans-serif;
    font-weight: 500;
}
</style>
