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
const flexDirection = computed(() => props.isComplement ? 'column' : 'column-reverse');
</script>

<template>
  <div :style="{display: 'flex', flexDirection: flexDirection, opacity: props.show ? 1 : 0, left: isAtTheStart ? 'auto' : '100%', top: isComplement ? '100%' : 'auto', bottom: isComplement ? 'auto' : '100%'}">
    <svg class="info-line-svg" viewBox="0 0 10 30" width="10" height="30">
      <line 
        class="info-line"
        x1="0" :y1="0"
        x2="0" :y2="30"
        stroke="black" 
        stroke-width="1" 
        stroke-dasharray="2,2" 
        vector-effect="non-scaling-stroke"
      />
    </svg>

    <p class="text">test</p>
  </div>
</template>

<style scoped>
.info-line-svg {
  display: flex;
  height: 30px;
  overflow: visible;
  pointer-events: none;
}
.text{
  margin: 0;
  line-height: 1;
}
</style>