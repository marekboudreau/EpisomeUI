<script setup>
import { geneReaderService } from '@/services/geneReaderService';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { INITIAL_GENE_RANGE } from '../constants';

const isFileOverDropZone = ref(false);
const allowedFileExtensions = ['gbk', 'gff', 'gtf', 'gbff', 'gff3']
const router = useRouter()

const handleDrop = (event) => {
    isFileOverDropZone.value = false;

    const file = event.dataTransfer.files[0]
    const fileExtension = file.name.split('.').pop().toLowerCase();
    
    const filePath = window.electronAPI.getFilePath(file);
    if(allowedFileExtensions.includes(fileExtension)){
        geneReaderService.start(filePath, 0, INITIAL_GENE_RANGE)
        router.push("/result")
    }
}
</script>

<template>
    <div class="container" :class="{'file-hover': isFileOverDropZone}" @dragover.prevent="isFileOverDropZone = true" @dragleave.prevent="isFileOverDropZone = false" @drop.prevent="handleDrop">
        <svg width="30%" height="30%" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round" class="dragAndDropIcone">
            <rect x="3" y="3" width="18" height="18" rx="4" class="dotted-rectangle"/>
            <rect x="3" y="3" width="18" height="18" rx="4" class="line-rectangle" />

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
.dragAndDropIcone rect{
    fill: none;
    stroke: currentColor;
    stroke-width: 0.5;
}
.dotted-rectangle {
    stroke-dasharray: 0.1 1.2;
}
.line-rectangle{
    stroke-dasharray: 80;
    stroke-dashoffset: 80;
    transition: stroke-dashoffset 0.2s ease-in;
}
.file-hover .line-rectangle{
    stroke-dashoffset: 0; /* Devient une ligne pleine */
}

/*+*/
.dragAndDropIcone line{
    transform-origin: center;
    transition: transform 0.5s cubic-bezier(0.68, -0.6, 0.32, 1.8)
}
.file-hover .dragAndDropIcone line {
    transform: scale(1.2);
}
</style>