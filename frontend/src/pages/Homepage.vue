<script setup>
import ToggleTheme from '@/components/ToggleTheme.vue';
import dragAndDropZone from '@/components/DragAndDropZone.vue';
</script>

<template>
    <ToggleTheme class="toggleTheme"/>
    <dragAndDropZone/>
</template>

<style>
.toggleTheme{
    position: absolute;
    top: 10px;
    right: 10px;
    z-index: 100;

    width: min-content; 
    height: min-content;
}
</style>