<script setup lang="ts">
import type { Gene } from '@/types/geneType';
import { getArrowPose } from '@/utils/coordinateMapper';

const props = defineProps<{
  genes: Gene[],
  min: number,
  max: number
}>();

</script>

<template>
    <div class="scale-line-wrapper">
        <div class="line"></div>
        <div class="ticks-wrapper">
            <div v-for="gene in genes" :key="gene.firstNucleoid" class="tick" :style="{ left: getArrowPose(gene.firstNucleoid, min, max) + '%' }" :class="gene.isComplement ? 'tick-bottom' : 'tick-top'">
                <p>{{ gene.firstNucleoid }}</p>
            </div>
        </div>
    </div>
</template>

<style>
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
</style>