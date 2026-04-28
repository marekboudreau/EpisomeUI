<script setup lang="ts">
import type { Gene } from '@/types/geneType';
import { computed, ref, watch } from 'vue';
import GeneLengthInfo from './GeneLengthInfo.vue';
import { useNavigation } from '@/composable/useNavigation';
import { useArrowStyle } from '@/composable/useArrowStyle';
import ArrowShape from './ArrowShape.vue';
import GeneInfos from './GeneInfos.vue';

const props = defineProps<{
  gene: Gene
  rangeMin: number
  rangeMax: number
  leftPos: number
  isAnyGeneSelected: boolean
}>();

const {focus, isFocusing, stopFocusing, selectedGene, isMovingFast} = useNavigation();
const {height, width, isZoomedOut} = useArrowStyle(props);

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
  left: props.leftPos + '%',
  height: height.value + 'px',
  marginTop: -(height.value / 2) + 'px'
}));

const closeButtonHorizontalPose = computed(() => {
  return props.gene.isComplement ? {right: "-5px"} : {left: "-5px"};
})

const showDetails = () => {
  if(!isSelected.value)
  focus(props.gene.firstNucleoid, props.gene.lastNucleoid, props.gene)
}
const stopShowingDetails = () => {
  stopFocusing(true)
}
</script>

<template>
  <div 
    class="arrow-container"
    :class="{'arrow-container-selected' : isSelected, 'arrow-container-hidden': isAnyGeneSelected && !isSelected, 'dezoom-animation': isFocusing}"
    :style="containerStyle"
    v-on="isMovingFast ? {} : { mouseenter: () => isHovered = true, mouseleave: () => isHovered = false, click: showDetails }"
  >
    <template v-if="!isZoomedOut">
      <ArrowShape :gene="props.gene" :range-max="props.rangeMax" :range-min="props.rangeMin" :class="{'rubber-effect': isSelected && !isFocusing}"/>

      <button :class="['pi', 'pi-times', isSelected ? 'close-button' : 'close-button-invisible']" @click.stop="stopShowingDetails" :style="closeButtonHorizontalPose"/>

      <GeneInfos class="gene-info-hidden" :class="{'gene-info' : isSelected}" :gene="props.gene"/>

      <GeneLengthInfo class="gene-length-info" :position="props.gene.firstNucleoid" :is-complement="gene.isComplement" :is-at-the-start="true" :show="isHovered && !isAnyGeneSelected"/>
      <GeneLengthInfo class="gene-length-info" :position="props.gene.lastNucleoid" :is-complement="gene.isComplement" :is-at-the-start="false" :show="isHovered && !isAnyGeneSelected"/>
    </template>
    <template v-else>
      <div class="lod-shape" :style="{ backgroundColor: gene.isComplement ? 'var(--red-arrow-color)' : 'var(--blue-arrow-color)' }"></div>
    </template>
  </div>
</template>

<style scoped>
.arrow-container{
  position: absolute;
  pointer-events: auto; 
  cursor: pointer;
  contain: layout style;
  z-index: 1;

  animation: entrance-animation 0.5s ease-out forwards;
  transition: 
    margin-top 0.5s ease-out,
}

.lod-shape {
  width: 100%;
  height: 100%;
  border-radius: 2px;
}

/*Gestion de l'animation de zoom et de dezoom*/
.arrow-container-selected {
  scale: 1.2;
  will-change: left, width, translate;
  transition: 
        left 0.5s ease-out, 
        width 0.5s ease-out,
        transform 0.5s ease-out,
        translate 0.5s ease-out,
        margin-top 0.5s ease-out, 
        scale 0.8s cubic-bezier(0.68, -0.6, 0.32, 1.6) !important;
  /*animation: selected-rubber-animation 0.5s ease-out 0.5;*/
}

.dezoom-animation{
  will-change: left, width, translate;
  transition: 
    left 0.6s ease-out, 
    width 0.6s ease-out,
    transform 0.6s ease-out,
    translate 0.6s ease-out;
}

/*Gestion du hover/selection*/
.arrow-container:hover,
.arrow-container-selected {
  z-index: 2;
  filter: drop-shadow(0 8px 6px rgba(0, 0, 0, 0.3));
}
.arrow-container:hover:not(.arrow-container-selected) {
  animation: hover-animation 0.4s ease-out forwards;
}

.arrow-container-hidden{ 
  display: none !important;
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
  color: var(--dark-grey-color);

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
  100% { transform: scale(1, 1); } 
}
</style>