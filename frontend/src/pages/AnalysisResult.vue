<script setup lang="ts">
import { computed, type ComputedRef, onMounted, ref } from 'vue';
import GeneArrow from '../components/GeneArrow.vue';
import {geneReaderService} from '@/services/geneReaderService';
import type { Gene } from '@/types/geneType';

const zoom = ref(5000)
const min = ref(0);
const max = ref(zoom.value);

const genes: ComputedRef<Gene[]> = computed(() => geneReaderService.genes.value);

onMounted(() => {
    geneReaderService.init();
});

function getArrowPose(firstNucleoid: number): number{
    const range = max.value - min.value;

    return ((firstNucleoid - min.value) * 100) / range;
}

const handleHorizontalScroll = (event: WheelEvent) => {
    if(event.ctrlKey){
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
                    <div v-for="gene in genes" :key="gene.firstNucleoid" class="tick" :style="{ left: getArrowPose(gene.firstNucleoid) + '%' }">
                        <p>{{ gene.firstNucleoid }}</p>
                    </div>
                </div>
            </div>
        </div>
        <kbd class="ctrlBtnIcon">Ctrl</kbd>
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
}
.arrow-container{
    display: flex;
    flex-direction: row;
    position: relative;
    height: 100%;
    width: 100%;
    top: 50%; 
    transform: translateY(-50%);
}
.arrow-container > div {
    position: absolute;
    top: 0;
}

/*scaleLine*/
.scale-line-wrapper{
    position: relative;
    width: 100%;
    justify-content: center;
    display: flex;
}
.line {
    position: absolute;
    width: 115%;             
    height: 2px;           
    background-color: var(--scale-line-color); 
}
.ticks-wrapper {
    position: relative;
    width: 100%;
    z-index: 1;
    height: 30px;
}
.tick {
  width: 2px;
  height: 16px;  
  bottom: 6px;
  background-color: #333;
  position: absolute;
}
.tick p {
    position: absolute;
    transform: translateX(-50%);
    top: 7px;
}
.ctrlBtnIcon {
    position: fixed;   
    bottom: 20px;   
    left: 20px;        
    z-index: 100;
}
</style>
