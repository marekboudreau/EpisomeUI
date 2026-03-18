<script setup lang="ts">
import type { Gene } from '@/types/geneType';
import { computed } from 'vue';

const props = defineProps<{
  gene: Gene
  rangeMin: number
  rangeMax: number
  leftPos: number
}>();

const isComplement = props.gene.isComplement;

const width = computed(() => {
  const range = props.rangeMax - props.rangeMin;
  return ((props.gene.lastNucleoid - props.gene.firstNucleoid)/range) * 100 + "%"
})
</script>

<template>
  <svg 
    :style="{position:'absolute', width: width, left: leftPos + '%', transform: isComplement ? 'scaleX(-1) translateY(-50%)' : 'translateY(-50%)', translate: isComplement ? '0 90px' : '0 -90px'}"
    height="50" 
    viewBox="0 0 100 20"
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    preserveAspectRatio="none"
  >
    <polygon 
      points="0,5 75,5 75,0 100,10 75,20 75,15 0,15" 
      fill="#4ade80" 
    />
  </svg>
</template>

<style scoped>
</style>