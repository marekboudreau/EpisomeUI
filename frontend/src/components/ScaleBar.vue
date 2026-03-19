<script setup lang="ts">
import type { Gene } from '@/types/geneType';
import { getArrowPose } from '@/utils/coordinateMapper';
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { getPixelPose, getNucleoidPose } from '@/utils/coordinateMapper';

const textWidth = 60;
const scaleLineRef = ref<HTMLElement | null>(null);
const containerWidth = ref(0);

const props = defineProps<{
  genes: Gene[],
  min: number,
  max: number
}>();

const ticks = computed(() => {
    if (containerWidth.value <= 0) return [];

    return props.genes.reduce((newTicks: {tickPose: number, isComplement: boolean}[], gene: Gene, i: number) => {
        const poseInPixel = getPixelPose(gene.firstNucleoid, props.min, props.max, containerWidth.value);

        if (i === 0) {
            newTicks.push({ tickPose: gene.firstNucleoid, isComplement: gene.isComplement });
            return newTicks;
        }

        const lastTick = newTicks[newTicks.length - 1];
        const lastPose = lastTick!.tickPose;
        const lastPoseInPixel = getPixelPose(lastPose, props.min, props.max, containerWidth.value);

        const diff = Math.abs(poseInPixel - lastPoseInPixel);

        if(diff > textWidth){
            newTicks.push({ tickPose: gene.firstNucleoid, isComplement: gene.isComplement });
        }
    
        return newTicks;
    }, []);
})

const updateWidth = () => {
  if (scaleLineRef.value) {
    containerWidth.value = scaleLineRef.value.clientWidth;
  }
};

onMounted(() => {
    updateWidth();
    window.addEventListener('resize', updateWidth);

    if (scaleLineRef.value) {
        containerWidth.value = scaleLineRef.value.clientWidth;
    }
});
onUnmounted(() => {
  window.removeEventListener('resize', updateWidth);
});
</script>

<template>
    <div class="scale-line-wrapper">
        <div class="line"></div>
        <div ref="scaleLineRef" class="ticks-wrapper">
            <div v-for="tick in ticks" :key="tick.tickPose" class="tick" :style="{ left: getArrowPose(tick.tickPose, min, max) + '%' }" :class="tick.isComplement ? 'tick-bottom' : 'tick-top'">
                <p>{{ tick.tickPose }}</p>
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