<script setup lang="ts">
import type { Gene } from '@/types/geneType';
import { computed, ref } from 'vue';
import GeneLengthInfo from './GeneLengthInfo.vue';

const props = defineProps<{
  gene: Gene
  rangeMin: number
  rangeMax: number
  leftPos: number
}>();

const isComplement = props.gene.isComplement;
const isHovered = ref(false);

const width = computed(() => {
  const range = props.rangeMax - props.rangeMin;
  return ((props.gene.lastNucleoid - props.gene.firstNucleoid)/range) * 100 + "%"
})
</script>

<template>
  <div 
    class="arrow-container"
    :style="{
      top: '50%',
      transform: isComplement ? 'scaleX(-1)' : 'none', 
      translate: isComplement ? '0 105px' : '0 -105px',
      width: width,
      left: leftPos + '%'
    }"
    @mouseenter="isHovered = true" 
    @mouseleave="isHovered = false"
  >
    <svg 
      class="arrow-svg"
      width="100%"
      height="28" 
      viewBox="0 8 100 14" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
    >
      <path 
        d="M 2,8 L 75,8 L 98,15 L 75,22 L 2,22 Z" 
        :fill="isComplement ? 'var(--red-color)' : 'var(--light-blue-color)'"
        :stroke="isComplement ? 'var(--red-color)' : 'var(--light-blue-color)'"
        stroke-width="4"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
    </svg>
    
    <GeneLengthInfo class="gene-length-info" :position="props.gene.firstNucleoid" :is-complement="gene.isComplement" :is-at-the-start="true" :show="isHovered"/>
    <GeneLengthInfo class="gene-length-info" :position="props.gene.lastNucleoid" :is-complement="gene.isComplement" :is-at-the-start="false" :show="isHovered"/>
  </div>
</template>

<style scoped>
.arrow-container{
  position: absolute;
  pointer-events: none;
  pointer-events: auto; 
  cursor: pointer;
  z-index: 1;

  height: 28px;
  margin-top: -14px;

  animation: entrance-animation 0.5s ease-out forwards;
}
.arrow-container:hover{
  animation: hover-animation 0.7s ease-out forwards;
  z-index: 2;
  filter: drop-shadow(0 8px 6px rgba(0, 0, 0, 0.3));
}

.arrow-svg {
  overflow: visible;
}

.gene-length-info{
  z-index: 5;
}

/*Animations*/
@keyframes hover-animation {
  0%  {transform: scale(1)}
  20% {transform: scale(1.25)}
  60% {transform: scale(1.17)}
  100%{transform: scale(1.2)}
}

@keyframes entrance-animation {
  0% {transform: scaleX(1.3);}
  50% {transform: scaleX(0.9);}
  80% {transform: scaleX(1.05);}
  100% {transform: scaleX(1);}
}
</style>