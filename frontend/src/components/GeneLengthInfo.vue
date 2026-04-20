<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
    isAtTheStart: boolean;
    position: number;
    isComplement: boolean;
    show: boolean;
}>();

const flexDirection = computed(() => props.isComplement ? 'column' : 'column-reverse');
const leftValue = computed(() => props.isAtTheStart ? '-2%' : '102%');
const topValue = computed(() => props.isComplement ? '100%' : 'auto');
const bottomValue = computed(() => props.isComplement ? 'auto' : '100%')

const textTransform = computed(() => {
  if (props.isAtTheStart) return 'translateX(-100%)';
  return 'translateX(0%)';
});
</script>

<template>
  <div class="info-wrapper" :class="{ 'info-wrapper-visible': props.show }">
    <svg class="info-line-svg" viewBox="0 0 1 30" width="1" height="30">
      <line 
        class="info-line"
        x1="0" :y1="isComplement ? (isAtTheStart ? -10 : 0) : 0"
        x2="0" :y2="isComplement ? 30 : (isAtTheStart ? 30 : 42)"
        stroke="currentColor" 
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

  transform: scaleY(0);
  transform-origin: v-bind("isComplement ? 'top' : 'bottom'");

  width: 0; 
  white-space: nowrap;
  align-items: flex-start;

  transition: transform 0.15s ease-out;
}
.info-wrapper-visible{
  transform: scaleY(1);
}
.info-line-svg {
  display: flex;
  height: 30px;
  overflow: visible;
  pointer-events: none;
  color: var(--text-color); 
}
.text{
  margin: 0;
  line-height: 1;
  transform: v-bind("textTransform");
  text-align: v-bind("props.isAtTheStart ? 'right' : 'left'");
}
</style>