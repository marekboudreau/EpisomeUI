<script setup lang="ts">
import type { Gene } from '@/types/geneType';
import { computed, ref, watch } from 'vue';
import GeneLengthInfo from './GeneLengthInfo.vue';
import { useNavigation } from '@/composable/useNavigation';
import { useArrowStyle } from '@/composable/useArrowStyle';
import ArrowShape from './ArrowShape.vue';

const props = defineProps<{
  gene: Gene
  rangeMin: number
  rangeMax: number
  leftPos: number
  isAnyGeneSelected: boolean
}>();

const {focus, isFocusing, stopFocusing} = useNavigation();
const {height, width} = useArrowStyle(props);

const isComplement = props.gene.isComplement;
const isHovered = ref(false);
const isSelected = ref(false);

const containerStyle = computed(() => ({
  top: '50%',
  translate: isSelected.value ? '0 0' : (props.gene.isComplement ? '0 105px' : '0 -105px'),
  width: width.value,
  left: props.leftPos + '%'
}));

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
    :style="containerStyle"
    @mouseenter="isHovered = true" 
    @mouseleave="isHovered = false"
    @click="showDetails"
  >
    <ArrowShape :gene="props.gene" :range-max="props.rangeMax" :range-min="props.rangeMin"/>

    <div v-if="isSelected" class="gene-info">
      <div class="global-info-section">
        <span class="depth gene-info-label"><span>Name: </span><span class="gene-info-label-value">{{ props.gene.name }}</span></span>

        <div class="info-spacer"></div>

        <span class="depth gene-info-label"><span>Locus Tag: </span><span class="gene-info-label-value">{{ props.gene.locusTag }}</span></span>
        <span class="depth gene-info-label"><span>Type: </span><span class="gene-info-label-value">{{ props.gene.type }}</span></span>
        <span class="depth gene-info-label"><span>Producing: </span><span class="gene-info-label-value">{{ props.gene.product }}</span></span>
        <span class="depth gene-info-label"><span>Protein ID: </span><span class="gene-info-label-value">{{ props.gene.protein }}</span></span>
      </div>

      <span class="translation-label">Translation: </span>
      <span class="depth translation-value">{{ props.gene.translation }}</span>
    </div>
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

  height: v-bind("height + 'px'");
  margin-top: v-bind("-(height / 2) + 'px'");

  animation: entrance-animation 0.5s ease-out forwards;
  transition: opacity 0.5s ease, height 0.5s ease-out, margin-top 0.5s ease-out, translate 0.5s ease-out;;
}

.arrow-container:hover,
.arrow-container-selected {
  z-index: 2;
  filter: drop-shadow(0 8px 6px rgba(0, 0, 0, 0.3));
}
.arrow-container:hover {
  animation: hover-animation 0.7s ease-out forwards;
}
.arrow-container-selected {
  z-index: 2;
  filter: drop-shadow(0 8px 6px rgba(0, 0, 0, 0.3));
  animation: selected-rubber-animation 0.6s ease-out forwards !important;
}

.arrow-container-hidden{ 
  opacity: 0;
}
.gene-length-info{
  z-index: 5;
}


.gene-info {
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
  grid-row: 2;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.depth{
  display: flex;
  background-color: v-bind(depthColor);
  box-shadow: inset 1px 1px 3px rgba(0, 0, 0, 0.15);
  border-radius: 6px;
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

  display: flex;
  width: v-bind(translationValueWidth);
  padding: 8px;

  overflow-y: auto;
  word-break: break-all;
  white-space: normal;

  color: var(--green-color);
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
@keyframes selected-rubber-animation {
  0%   { transform: scale(1, 1); }
  40%  { transform: scale(1.3, 0.85); }
  70%  { transform: scale(1.1, 1.25); }
  100% { transform: scale(1.2, 1.2); } 
}
</style>