<script setup lang="ts">
import type { Gene } from '@/types/geneType';
import { computed } from 'vue';

const props = defineProps<{
    gene: Gene
}>()

const leftGap = computed(() => {
  return props.gene.isComplement ? '5%' : '0%';
})
const sectionGap = computed(() => {
  return props.gene.isComplement ? '15px' : '30px';
})
const translationValueWidth = computed(() => {
  return props.gene.isComplement ? '85%' : '90%';
})
const depthColor = computed(() => {
  return props.gene.isComplement ? 'var(--dark-red-color)' : 'var(--dark-blue-color)';
})
</script>

<template>
    <div class="container">
      <div class="global-info-section">
        <span class="depth gene-info-label"><span>Name: </span><span class="gene-info-label-value">{{ props.gene.name }}</span></span>

        <div class="info-spacer"></div>

        <span class="depth gene-info-label"><span>Locus Tag: </span><span class="gene-info-label-value">{{ props.gene.locusTag }}</span></span>
        <span class="depth gene-info-label"><span>Type: </span><span class="gene-info-label-value">{{ props.gene.type }}</span></span>
        <span class="depth gene-info-label"><span>Producing: </span><span class="gene-info-label-value">{{ props.gene.product }}</span></span>
        <span class="depth gene-info-label"><span>Protein ID: </span><span class="gene-info-label-value">{{ props.gene.protein }}</span></span>
      </div>

      <span class="translation-label">Translation: </span>
      <span class="depth translation-value" @wheel.stop>{{ props.gene.translation }}</span>
    </div>
</template>

<style scoped>
.container {
  position: absolute;
  display: grid;
  grid-template-columns: 370px 1fr;
  grid-template-rows: auto 1fr;

  height: 100%;
  width: 100%;
  left: v-bind(leftGap);
  align-content: center;

  column-gap: v-bind(sectionGap);
}
.global-info-section{
  grid-column: 1;
  grid-row: 2 / 3;
  display: flex;
  flex-direction: column;
  gap: 3px;
  height: 100%;
}
.depth{
  display: flex;
  background-color: v-bind(depthColor);
  box-shadow: inset 1px 1px 3px rgba(0, 0, 0, 0.15);
  border-radius: 6px;
  transform: scale(1);
  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease;
}
.depth:hover{
  box-shadow: 2px 2px 5px rgba(0, 0, 0, 0.3); 
  border-radius: 6px;
  transform: scale(1.04);
}
.gene-info-label {
  box-sizing: border-box;
  padding: 5px 10px;

  justify-content: space-between;
  width: 100%;
  gap: 20px;
  
  color: white;
}
.gene-info-label-value{
  flex-grow: 1;
  text-align: right;
  min-width: 0;
  overflow-wrap: break-word;

  color: var(--green-color);
  height: 100%;
}
.info-spacer{
  flex-grow: 1;
}


.translation-section{
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  align-items: flex-start;
}
.translation-label{
  grid-column: 2;
  grid-row: 1;
  align-self: end;
  color: white;
}
.translation-value{
  grid-column: 2;
  grid-row: 2;

  height: auto;
  align-self: stretch;
  min-height: 0;

  display: block;
  width: v-bind(translationValueWidth);
  padding: 8px;

  overflow-y: auto;
  word-break: break-all;
  white-space: normal;
  overscroll-behavior: contain;

  color: var(--green-color);
}
</style>