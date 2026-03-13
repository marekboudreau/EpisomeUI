<script setup>
import ToggleTheme from '@/components/ToggleTheme.vue';
import dragAndDropZone from '@/components/DragAndDropZone.vue';
</script>

<template>
    <div class="container">
        <ToggleTheme class="toggleTheme"/>
        <dragAndDropZone/>
    </div>
</template>

<style>
.container{
    width: 100%;
    height: 100%;
}
.toggleTheme{
    position: absolute;
    top: 10px;
    right: 10px;
    z-index: 100;

    width: min-content; 
    height: min-content;
}
</style>