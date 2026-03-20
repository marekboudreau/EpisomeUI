<script setup lang="ts">
const props = defineProps<{
    isShiftPressed: boolean;
    isCtrlPressed: boolean
}>();
</script>

<template>
    <div class="zoom-helper" v-if="!isCtrlPressed">
        <kbd class="btnPressIcon">Ctrl</kbd> 
        <p>: Zoom</p>
    </div>
    <div class="zoom-helper" v-else-if="!isShiftPressed">
        <kbd class="btnPressIcon">Shift</kbd> 
        <p>: Zoom Speed x 3</p>
    </div>
</template>

<style>
.zoom-helper{
    position: fixed;   
    bottom: 20px;   
    left: 20px;    
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 5px;
}
.btnPressIcon {    
    border: 1px solid black;
    background-color: var(--light-green-color);
    border-radius: 8px;
    padding: 5px 10px;
}
.zoom-helper p {
    margin: 0;
    display: flex;
    align-items: center;
    line-height: 1;
    font-family: sans-serif;
    font-weight: 500;
}
</style>