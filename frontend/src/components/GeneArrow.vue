<script setup lang="ts">
import type { Gene } from '@/types/geneType';

const props = defineProps<{
  gene: Gene
  rangeMin: number
  rangeMax: number
}>();

const isComplement = props.gene.isComplement;
const range = props.rangeMax - props.rangeMin;
const width = ((props.gene.lastNucleoid - props.gene.firstNucleoid)/range) * 100 + "%"
</script>

<template>
  <svg 
    :style="{ width: width, transform: isComplement ? 'scaleX(-1)' : 'none', translate: isComplement ? '0 100px' : '0 -100px'}"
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