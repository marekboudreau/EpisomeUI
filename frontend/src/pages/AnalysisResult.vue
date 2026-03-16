<script setup lang="ts">
import { computed, type ComputedRef, onMounted, ref } from 'vue';
import GeneArrow from '../components/GeneArrow.vue';
import {geneReaderService} from '@/services/geneReaderService';
import type { Gene } from '@/types/geneType';

const min = ref(0);
const max = ref(5000);
const numberOfTicks = 10;

onMounted(() => {
    geneReaderService.init();
});

function getArrowPose(firstNucleoid: number): number{
    const range = max.value - min.value;

    return (firstNucleoid * 100) / range
}

const genes: ComputedRef<Gene[]> = computed(() => geneReaderService.genes.value);
</script>

<template>
    <div class="container">
        <div class="viewer-area">
            <div class="arrow-container">
                <div v-for="gene in genes" :style="{left: getArrowPose(gene.firstNucleoid) + '%'}">
                    <GeneArrow :gene="gene" :range-max="max" :range-min="min"/>
                </div>  
            </div>

            <div class="scale-line-wrapper">
                <div class="line"></div>
                <div class="ticks-wrapper">
                    <div v-for="i in (numberOfTicks +1)" :key="i" class="tick">
                        <p>{{ Math.round((max/numberOfTicks) * (i - 1)) }}</p>
                    </div>
                </div>
            </div>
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
    display: flex;
    justify-content: space-between;
    width: 100%;
    z-index: 1;
}
.tick {
  width: 2px;
  height: 16px;  
  bottom: 6px;
  background-color: #333;
  position: relative;
}
.tick p {
    position: absolute;
    transform: translateX(-50%);
    top: 7px;
}
</style>
