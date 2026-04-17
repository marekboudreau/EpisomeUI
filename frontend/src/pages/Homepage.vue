<script setup>
import ToggleTheme from '@/components/ToggleTheme.vue';
import dragAndDropZone from '@/components/DragAndDropZone.vue';
</script>

<template>
    <div class="container">
        <dragAndDropZone/>
    </div>
</template>

<style>
.container{
    width: 100%;
    height: 100%;
}
</style>