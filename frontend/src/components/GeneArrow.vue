<script setup lang="ts">
import type { Gene } from '@/types/geneType';
import { computed, ref, watch } from 'vue';
import GeneLengthInfo from './GeneLengthInfo.vue';
import { useNavigation } from '@/composable/useNavigation';
import { useArrowStyle } from '@/composable/useArrowStyle';
import ArrowShape from './ArrowShape.vue';
import GeneInfos from './GeneInfos.vue';
import { getArrowPose } from '@/utils/coordinateMapper';

const props = defineProps<{
  gene: Gene
  isAnyGeneSelected: boolean
}>();

const { min, max, focus, stopFocusing, selectedGene } = useNavigation();
const currentLeftPos = computed(() => getArrowPose(props.gene.firstNucleoid, min.value, max.value));

const styleParams = computed(() => ({
  gene: props.gene,
  rangeMin: min.value,
  rangeMax: max.value
}));
const { height, width } = useArrowStyle(styleParams as any);

const isHovered = ref(false);

const isSelected = computed(() => {
  if (!selectedGene.value) return false;
  return props.gene.firstNucleoid === selectedGene.value.firstNucleoid && 
         props.gene.lastNucleoid === selectedGene.value.lastNucleoid;
});

const containerStyle = computed(() => ({
  top: '50%',
  translate: isSelected.value ? '0 0' : (props.gene.isComplement ? '0 105px' : '0 -105px'),
  width: width.value,
  left: currentLeftPos.value + '%'
}));

const closeButtonHorizontalPose = computed(() => {
  return props.gene.isComplement ? {right: "-5px"} : {left: "-5px"};
})

const showDetails = () => {
  focus(props.gene.firstNucleoid, props.gene.lastNucleoid, props.gene)
}
const stopShowingDetails = () => {
  stopFocusing(true)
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
    <ArrowShape :gene="props.gene" :range-max="max" :range-min="min"/>

    <button :class="['pi', 'pi-times', isSelected ? 'close-button' : 'close-button-invisible']" @click.stop="stopShowingDetails" :style="closeButtonHorizontalPose"/>

    <GeneInfos class="gene-info-hidden" :class="{'gene-info' : isSelected}" :gene="props.gene"/>

    <GeneLengthInfo class="gene-length-info" :position="props.gene.firstNucleoid" :is-complement="gene.isComplement" :is-at-the-start="true" :show="isHovered && !isAnyGeneSelected"/>
    <GeneLengthInfo class="gene-length-info" :position="props.gene.lastNucleoid" :is-complement="gene.isComplement" :is-at-the-start="false" :show="isHovered && !isAnyGeneSelected"/>
  </div>
</template>

<style scoped>
.arrow-container{
  position: absolute;
  pointer-events: auto; 
  cursor: pointer;
  z-index: 1;

  height: v-bind("height + 'px'");
  margin-top: v-bind("-(height / 2) + 'px'");

  animation: entrance-animation 0.5s ease-out forwards;
  transition: margin-top 0.5s ease-out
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
  transition: none !important;
  animation: selected-rubber-animation 0.7s ease-out forwards !important;
}

.arrow-container-hidden{ 
  opacity: 0;
}
.gene-length-info{
  z-index: 5;
}

:deep(.gene-info-hidden){
  transform: scale(0);
  opacity: 0;
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
  transform-origin: center;
}
:deep(.gene-info-hidden.gene-info){
  transform: scale(1) !important;
  opacity: 1 !important;
  transition-delay: 0.5s;
}

/*Close button*/
.close-button, .close-button-invisible {
  position: absolute;
  top: -15px;
  background: none;
  border: none;
  cursor: pointer;
  color: var(--scale-line-color);

  display: flex;
  height: 40px;
  width: 40px;
  
  transition: font-size 0.8s 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), transform 0.1s ease-out, color 0.2s ease-out;
}

.close-button {
  font-size: 1.4rem;
  opacity: 1;
  pointer-events: auto;

  transform: scale(1);
}
.close-button:hover{
  transform: scale(1.3);
  color: black;
}
.close-button-invisible {
  font-size: 0rem;
  opacity: 0;
  pointer-events: none;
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
  0%   { transform: scale(1, 1) }
  40%  { transform: scale(1.3, 0.85); }
  70%  { transform: scale(1.1, 1.25); }
  100% { transform: scale(1.2, 1.2); } 
}
</style>