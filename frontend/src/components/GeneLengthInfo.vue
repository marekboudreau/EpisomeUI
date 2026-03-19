<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
    isAtTheStart: boolean;
    position: number;
    isComplement: boolean;
    show: boolean;
}>();

const getXPose = computed(() => {
    if(props.isAtTheStart){
        return props.isComplement ? 100 : 0
    }
    return props.isComplement ? 0 : 100
})
</script>

<template>
  <svg class="info-line-svg" viewBox="0 0 10 100" :x="getXPose" y="-35" width="10" height="100" :style="{opacity: props.show ? 1 : 0}">
    <line 
      class="info-line"
      x1="0" :y1="50" 
      x2="0" :y2="isComplement ? 75 : 25" 
      stroke="black" 
      stroke-width="1" 
      stroke-dasharray="2,2" 
      vector-effect="non-scaling-stroke"
    />

    <text x="50" :y="isComplement ? 115 : -10" text-anchor="middle" class="info-text" fill="black">
        {{ props.position }}
    </text>
  </svg>
</template>

<style scoped>
.info-line-svg {
  height: 100px;
  pointer-events: none;
}
</style>