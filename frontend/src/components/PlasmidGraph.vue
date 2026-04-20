<script setup lang="ts">
import DragAndDropZone from './DragAndDropZone.vue';
</script>

<template>
  <div class="graph-container">
    <DragAndDropZone :isInPlasmidGraphZone="true"/>
  </div>

</template>

<style>
.graph-container {
    position: absolute; 
    left: 0;
    right: 0;
    
    height: 250px; 
    z-index: 0;

    background-color: var(--graph-background-color);
}
</style>