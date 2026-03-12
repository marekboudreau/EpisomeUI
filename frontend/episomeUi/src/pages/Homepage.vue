<script setup>
import ToggleTheme from '@/components/ToggleTheme.vue';
import { ref } from 'vue';

const isFileOverDropZone = ref(false);
const allowedFileExtensions = ['gbk', 'gff', 'gtf', 'gbff', 'gff3']

const handleDrop = (event) => {
    isFileOverDropZone.value = false;

    const file = event.dataTransfer.files[0]
    const fileExtension = file.name.split('.').pop().toLowerCase();
    if(allowedFileExtensions.includes(fileExtension)){
        console.log(file.name)
        //envoie au backend pour algorithme
    }
}
</script>

<template>
    <ToggleTheme class="toggleTheme"/>

    <div class="container" @dragover.prevent="isFileOverDropZone = true" @dragleave.prevent="isFileOverDropZone = false" @drop.prevent="handleDrop">
        <svg width="30%" height="30%" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" class="dragAndDropIcone">
            <rect x="3" y="3" width="18" height="18" rx="4" style="stroke-dasharray: 0.1 1.2;"/>
            <line x1="12" y1="8" x2="12" y2="16" style="stroke-dasharray: 0;" />
            <line x1="8" y1="12" x2="16" y2="12" style="stroke-dasharray: 0;" />
        </svg>
    </div>
</template>

<style>
.container{
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
}
.dragAndDropIcone{
    display: flex;
    color: var(--primary-color);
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