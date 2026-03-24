<script setup lang="ts">
import type { Gene } from '@/types/geneType';
import { computed, ref, watch } from 'vue';
import GeneLengthInfo from './GeneLengthInfo.vue';
import { useNavigation } from '@/composable/useNavigation';
import { useArrowMorph } from '@/composable/useArrowMorph';

const {focus, isFocusing, stopFocusing} = useNavigation();
const {arrowTipSize, arrowHeight} = useArrowMorph();

const props = defineProps<{
  gene: Gene
  rangeMin: number
  rangeMax: number
  leftPos: number
  isAnyGeneSelected: boolean
}>();

const isComplement = props.gene.isComplement;
const isHovered = ref(false);
const isSelected = ref(false);

const width = computed(() => {
  const range = props.rangeMax - props.rangeMin;
  return ((props.gene.lastNucleoid - props.gene.firstNucleoid)/range) * 100 + "%"
})

const arrowPath = computed(() => {
  const tipBase = 100 - arrowTipSize.value;
  return `M 0,8 L ${tipBase},8 L 100,15 L ${tipBase},22 L 0,22 Z`;
});
const complementArrowPath = computed(() => {
  const tipBase = arrowTipSize.value;
  return `M 100,8 L ${tipBase},8 L 0,15 L ${tipBase},22 L 100,22 Z`;
});

//Enlever le focus au mouvement
watch(() => [props.rangeMin, props.rangeMax], ([newMin, newMax], [oldMin, oldMax]) => {
  if (newMin === undefined || oldMin === undefined || isFocusing.value) return;

  if (isSelected.value && Math.abs(newMin - oldMin) > 5) {
    isSelected.value = false;
    stopFocusing()
  }
});

const showDetails = () => {
  isSelected.value = true;
  focus(props.gene.firstNucleoid, props.gene.lastNucleoid, props.gene)
}
</script>

<template>
  <div 
    class="arrow-container"
    :class="{'arrow-container-selected' : isSelected, 'arrow-container-hidden': isAnyGeneSelected && !isSelected}"
    :style="{
      top: '50%',
      translate: isSelected ? '0 0' : (isComplement ? '0 105px' : '0 -105px'),
      width: width,
      left: leftPos + '%'
    }"
    @mouseenter="isHovered = true" 
    @mouseleave="isHovered = false"
    @click="showDetails"
  >
    <svg 
      class="arrow-svg"
      width="100%"
      height="100%" 
      viewBox="0 8 100 14" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      v-if="!isComplement"
    >
      <path 
        :d="arrowPath"
        fill="var(--light-blue-color)"
        stroke="var(--light-blue-color)"
        stroke-width="4"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
    </svg>

    <svg 
      class="arrow-svg"
      width="100%"
      height="100%" 
      viewBox="0 8 100 14" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      v-else
    >
      <path 
        :d="complementArrowPath"
        fill="var(--red-color)"
        stroke="var(--red-color)"
        stroke-width="4"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
    </svg>
    
    <GeneLengthInfo class="gene-length-info" :position="props.gene.firstNucleoid" :is-complement="gene.isComplement" :is-at-the-start="true" :show="isHovered && !isAnyGeneSelected"/>
    <GeneLengthInfo class="gene-length-info" :position="props.gene.lastNucleoid" :is-complement="gene.isComplement" :is-at-the-start="false" :show="isHovered && !isAnyGeneSelected"/>
  </div>
</template>

<style scoped>
.arrow-container{
  position: absolute;
  pointer-events: none;
  pointer-events: auto; 
  cursor: pointer;
  z-index: 1;

  height: v-bind("arrowHeight + 'px'");
  margin-top: v-bind("-(arrowHeight / 2) + 'px'");

  animation: entrance-animation 0.5s ease-out forwards;
  transition: opacity 0.5s ease, height 0.5s ease-out, margin-top 0.5s ease-out, translate 0.5s ease-out;;
}
.arrow-container:hover,
.arrow-container-selected {
  animation: hover-animation 0.7s ease-out forwards;
  z-index: 2;
  filter: drop-shadow(0 8px 6px rgba(0, 0, 0, 0.3));
}
.arrow-container-hidden{ 
  opacity: 0;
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