<script setup lang="ts">
import type { Gene } from '@/types/geneType';
import { useArrowStyle } from '@/composable/useArrowStyle';

const props = defineProps<{
    gene: Gene;
    rangeMin: number;
    rangeMax: number;
}>()

const {arrowPath, complementArrowPath} = useArrowStyle(props);

const isComplement = props.gene.isComplement;
</script>

<template>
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
        fill="var(--blue-arrow-color)"
        stroke="var(--blue-arrow-color)"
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
        fill="var(--red-arrow-color)"
        stroke="var(--red-arrow-color)"
        stroke-width="4"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
    </svg>
</template>

<style>
.arrow-svg {
  overflow: visible;
}

</style>