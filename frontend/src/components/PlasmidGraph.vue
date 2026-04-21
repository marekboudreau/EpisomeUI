<script setup lang="ts">
import { computed } from 'vue';
import DragAndDropZone from './DragAndDropZone.vue';
import { useTabStore } from '@/stores/tabStore';

const {layersToShow} = useTabStore();

const isGraphDefined = computed(() => {
  return !!layersToShow.value[0]?.plasmidDataReader
})
</script>

<template>
  <div class="graph-container">
    <DragAndDropZone v-if="!isGraphDefined" :isInPlasmidGraphZone="true"/>
    <div v-else v-for="point in layersToShow[0]?.plasmidDataReader.data.value">
      <p>{{point.nucleoid}}</p>
    </div>
  </div>
</template>

<style>
.graph-container {
  display: flex;
  position: absolute; 
  flex-direction: column;
  left: 0;
  right: 0;
  
  height: 250px; 
  z-index: 0;

  background-color: var(--graph-background-color);
  border: 1px solid var(--primary-color);
}
</style>