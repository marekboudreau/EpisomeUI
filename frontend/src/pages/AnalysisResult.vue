<script setup lang="ts">
import { computed, type ComputedRef, onMounted, ref } from 'vue';
import GeneArrow from '../components/GeneArrow.vue';
import {geneReaderService} from '@/services/geneReaderService';
import type { Gene } from '@/types/geneType';

const zoom = ref(5000)
const min = ref(0);
const max = ref(zoom.value);
const isCtrlPressed = ref(false)

const genes: ComputedRef<Gene[]> = computed(() => geneReaderService.genes.value);

onMounted(() => {
    geneReaderService.init();

    //lecture pour le ctrl por zoomer
    window.addEventListener('keydown', handleKey);
    window.addEventListener('keyup', handleKey);
});

function getArrowPose(firstNucleoid: number): number{
    const range = max.value - min.value;

    return ((firstNucleoid - min.value) * 100) / range;
}

const handleKey = (event: KeyboardEvent) => {
  isCtrlPressed.value = event.ctrlKey;
};

const handleHorizontalScroll = (event: WheelEvent) => {
    if(isCtrlPressed.value){
        //zoom
        const screenZone = (event.currentTarget as HTMLElement).getBoundingClientRect();
        const mousePercent = (event.clientX - screenZone.left) / screenZone.width
        const mousePose = min.value + (mousePercent * (max.value - min.value));

        zoom.value = Math.max(100, zoom.value + event.deltaY * 2);

        min.value = mousePose - (zoom.value * mousePercent);
        max.value = min.value + zoom.value;
    }
    else{
        //scroll gauche/droite
        event.preventDefault();
        const newMin = Math.max(0, min.value + event.deltaY);

        min.value = newMin;
        max.value = newMin + zoom.value;
    }
};
</script>

<template>
    <div class="container" @wheel="handleHorizontalScroll">
        <div class="viewer-area">
            <div class="arrow-container">
                <div v-for="gene in genes" :style="{left: getArrowPose(gene.firstNucleoid) + '%'}">
                    <GeneArrow :gene="gene" :range-max="max" :range-min="min"/>
                </div>  
            </div>

            <div class="scale-line-wrapper">
                <div class="line"></div>
                <div class="ticks-wrapper">
                    <div v-for="gene in genes" :key="gene.firstNucleoid" class="tick" :style="{ left: getArrowPose(gene.firstNucleoid) + '%' }" :class="gene.isComplement ? 'tick-bottom' : 'tick-top'">
                        <p>{{ gene.firstNucleoid }}</p>
                    </div>
                </div>
            </div>
        </div>

        <div class="zoom-helper" v-if="!isCtrlPressed">
            <kbd class="ctrlBtnIcon">Ctrl</kbd> 
            <p>: Zoom</p>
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

/*scaleLine*/
.scale-line-wrapper{
    position: absolute;
    width: 100%;
    justify-content: center;
    display: flex;
    top: 50%;
    transform: translateY(-50%);
}
.line {
    position: absolute;
    width: 115%;             
    height: 2px;           
    background-color: var(--scale-line-color); 
    top: 0;
}
.ticks-wrapper {
    position: relative;
    width: 100%;
    z-index: 1;
}
.tick {
  width: 2px;
  height: 20px;  
  background-color: #333;
  position: absolute;

  top: 50%;
  transform: translateY(-50%);
}
.tick p {
    position: absolute;
    transform: translateX(-50%);
}

.tick-top p{
    bottom: 12px
}
.tick-bottom p{
    top: 12px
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
.ctrlBtnIcon {    
    border: 2px solid black;
    border-radius: 7px;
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
