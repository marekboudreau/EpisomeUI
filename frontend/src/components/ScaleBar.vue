<script setup lang="ts">
import type { Gene } from '@/types/geneType';
import { getArrowPose } from '@/utils/coordinateMapper';
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { getPixelPose, getNucleoidPose } from '@/utils/coordinateMapper';
import { useNavigation } from '@/composable/useNavigation';

const textWidth = 90;
const scaleLineRef = ref<HTMLElement | null>(null);
const containerWidth = ref(0);

const {selectedGene, getVelocity} = useNavigation();

const props = defineProps<{
  genes: Gene[],
  min: number,
  max: number,
  isGeneSelected: boolean
}>();

const ticks = computed(() => {
    if (containerWidth.value <= 0) return [];

    if(props.isGeneSelected && selectedGene.value){
        return [
            {tickPose: 0, isComplement: selectedGene.value.isComplement, tickPoseOnScale: selectedGene.value.firstNucleoid},
            {tickPose: 100, isComplement: selectedGene.value.isComplement, tickPoseOnScale: selectedGene.value.lastNucleoid}
        ]
    }

    const newGenes = props.genes.reduce((newTicks: {tickPose: number, isComplement: boolean, tickPoseOnScale: number}[], gene: Gene) => {
        if (gene.firstNucleoid < props.min || gene.firstNucleoid > props.max) {
            return newTicks;
        }

        const pose = getArrowPose(gene.firstNucleoid, props.min, props.max);
        const firstNucleoidInPixel = getPixelPose(gene.firstNucleoid, props.min, props.max, containerWidth.value);
        const lastNucleoidInPixel = getPixelPose(gene.lastNucleoid, props.min, props.max, containerWidth.value);
        const widthInPixel = lastNucleoidInPixel - firstNucleoidInPixel;

        if (newTicks.length === 0) {
            newTicks.push({ 
                tickPose: pose, 
                isComplement: gene.isComplement, 
                tickPoseOnScale: gene.firstNucleoid 
            });
            return newTicks;
        }

        const lastAddedTick = newTicks[newTicks.length - 1];
        if (!lastAddedTick) return newTicks
        const lastAddedTickInPixel = getPixelPose(lastAddedTick.tickPoseOnScale, props.min, props.max, containerWidth.value);

        if (widthInPixel >= textWidth || firstNucleoidInPixel > lastAddedTickInPixel + textWidth) {
            newTicks.push({ 
                tickPose: pose, 
                isComplement: gene.isComplement, 
                tickPoseOnScale: gene.firstNucleoid 
            });
        }
        
        return newTicks;
    }, []);

    return newGenes;
});

const dynamicTransitionDuration = computed(() => {
    const speed = Math.abs(getVelocity());
    
    if (speed < 0.5) return '0.4s';
    if (speed < 2) return '0.1s'; 
    
    return '0.05s'; // Scroll très rapide : transition quasi-instantanée (50ms)
});

const updateWidth = () => {
  if (scaleLineRef.value) {
    console.log("Largeur calculée ScaleBar:", containerWidth.value);
    console.log("Largeur réelle fenêtre:", window.innerWidth);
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
            <TransitionGroup name="tick-fade" tag="div" class="ticks-container">
                <div v-for="tick in ticks" :key="tick.tickPoseOnScale" class="tick" :style="{ left: tick.tickPose + '%' }" :class="tick.isComplement ? 'tick-bottom' : 'tick-top'">
                    <p>{{ tick.tickPoseOnScale }}</p>
                </div>
            </TransitionGroup>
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

    transform: v-bind("isGeneSelected ? 'translateY(250px)' : 'translateY(-50%)'");
    transition: transform v-bind(dynamicTransitionDuration) ease-in-out;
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
  transform: translateY(-50%) scale(1);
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

.tick-fade-enter-active,
.tick-fade-leave-active {
  transition: transform 0.3s ease;
}
.tick-fade-enter-from,
.tick-fade-leave-to {
  transform: translateY(-50%) scale(0);
}
.tick-fade-leave-active {
  position: absolute;
}
</style>