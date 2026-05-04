<script setup lang="ts">
import type { Gene } from '@/types/geneType';
import { computed, ref } from 'vue';
import 'primeicons/primeicons.css'
import Info from './Info.vue';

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
</script>

<template>
    <div class="container">
      <div class="global-info-section">
        <Info label="Name " :value="props.gene.name" :is-complement="props.gene.isComplement"/>
        
        <div class="info-spacer"></div>

        <Info label="Locus Tag" :value="props.gene.locusTag" :is-complement="props.gene.isComplement"/>
        <Info label="Type" :value="props.gene.type" :is-complement="props.gene.isComplement"/>
        <Info label="Producing" :value="props.gene.product" :is-complement="props.gene.isComplement"/>
        <Info label="Protein ID" :value="props.gene.protein" :is-complement="props.gene.isComplement"/>
      </div>

      <span class="translation-label">Translation: </span>
      <Info class="translation-section" :value="props.gene.translation" :is-complement="props.gene.isComplement" :is-translation-section="true" :first-nucleoid="props.gene.firstNucleoid" :last-nucleoid="props.gene.lastNucleoid"/>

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
.info-spacer{
  flex-grow: 1;
}


.translation-section {
  grid-column: 2;
  grid-row: 2;
  
  display: flex;
  flex-direction: column;
  height: 100%;
}
.translation-label {
  grid-column: 2;
  grid-row: 1;
  align-self: end;
  color: white;
}
</style>