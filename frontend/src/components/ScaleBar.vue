<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useNavigation } from '@/composable/useNavigation'
import { useTabStore } from '@/stores/tabStore';
import { useScaleBar } from '@/composable/useScalebar';

const scaleLineRef = ref<HTMLElement | null>(null);

const {selectedGene, getVelocity} = useNavigation();
const {isAnyGeneSelected} = useTabStore();
const {setScaleBarWidth, scaleBarTicks} = useScaleBar()

const updateWidth = () => {
    if (scaleLineRef.value) {
        setScaleBarWidth(scaleLineRef.value.clientWidth);
    }
}

onMounted(() => {
    updateWidth();
    window.addEventListener('resize', updateWidth);
});

onUnmounted(() => {
    window.removeEventListener('resize', updateWidth);
});

const dynamicTransitionDuration = computed(() => {
    const speed = Math.abs(getVelocity());
    
    if (speed < 0.5) return '0.4s';
    if (speed < 2) return '0.1s'; 
    
    return '0.05s';
});
</script>

<template>
    <div class="scale-line-wrapper">
        <div class="line"></div>
        <div ref="scaleLineRef" class="ticks-wrapper">
            <TransitionGroup name="tick-fade" tag="div" class="ticks-container">
                <div v-for="tick in scaleBarTicks" :key="tick.tickPoseOnScale" class="tick" :style="{ left: tick.tickPose + '%' }" :class="tick.isComplement ? 'tick-bottom' : 'tick-top'">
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

    transform: v-bind("isAnyGeneSelected ? 'translateY(250px)' : 'translateY(-50%)'");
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
    margin: 0 40px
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