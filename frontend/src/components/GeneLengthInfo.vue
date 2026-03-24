<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
    isAtTheStart: boolean;
    position: number;
    isComplement: boolean;
    show: boolean;
    isSelected: boolean;
}>();

const flexDirection = computed(() => props.isComplement ? 'column' : 'column-reverse');
const leftValue = computed(() => props.isAtTheStart ? '0%' : '100%');
const topValue = computed(() => props.isComplement ? '100%' : 'auto');
const bottomValue = computed(() => props.isComplement ? 'auto' : '100%')
const yScale = computed(() => props.show ? 1 : 0)

const textTransform = computed(() => {
  if (props.isSelected) return 'translateX(-50%)'
  return props.isAtTheStart ? 'translateX(-100%)' : 'translateX(-0%)';
});
</script>

<template>
  <div class="info-wrapper" v-if="!isComplement">
    <svg class="info-line-svg" viewBox="0 0 10 30" width="10" height="30">
      <line 
        class="info-line"
        x1="0" :y1="isAtTheStart ? 0 : isComplement ? -10 : 0"
        x2="0" :y2="isAtTheStart ? 30 : isComplement ? 30 : 42"
        stroke="black" 
        stroke-width="1" 
        stroke-dasharray="2,2" 
        vector-effect="non-scaling-stroke"
      />
    </svg>

    <p class="text">{{ props.position }}</p>
  </div>

  <div class="info-wrapper" v-else>
    <svg class="info-line-svg" viewBox="0 0 10 30" width="10" height="30">
      <line 
        class="info-line"
        x1="0" y1="0"
        x2="0" y2="30"
        stroke="black" 
        stroke-width="1" 
        stroke-dasharray="2,2" 
        vector-effect="non-scaling-stroke"
      />
    </svg>
    <p class="text">{{ props.position }}</p>
  </div>
</template>

<style scoped>
.info-wrapper{
  position: absolute;
  display: flex;

  flex-direction: v-bind(flexDirection);
  left: v-bind(leftValue);
  top: v-bind(topValue);
  bottom: v-bind(bottomValue);

  transform: scaleY(v-bind(yScale));
  transition: transform 0.15s ease-out;
  transform-origin: v-bind("isComplement ? 'top' : 'bottom'");
}
.info-line-svg {
  display: flex;
  height: 30px;
  overflow: visible;
  pointer-events: none;
}
.text{
  margin: 0;
  line-height: 1;
  transform: v-bind("textTransform");

  transition: transform 0.3s ease-out;
}
</style>