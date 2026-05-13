<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useTabs } from '@/composable/useTabs';
import { useNavigation } from '@/composable/useNavigation';
import { TSV_FILE_FILE_EXTENSION } from '@/constants'

const isFileOverDropZone = ref(false);
const isLoading = ref(false);
const router = useRouter()
const { addTab, linkPlasmidResults } = useTabs()
const { getVelocity } = useNavigation();

const isHovering = computed(() => isFileOverDropZone.value || isLoading.value);

const props = defineProps({
    isInPlasmidGraphZone: {
        type: Boolean,
        default: false
    }
});

const emit = defineEmits(['showAlertBox'])

const showHelper = computed(() => {
    const velocity = getVelocity();
    return velocity < 0.3 && velocity >= -0.3;
})
const handleDrop = (event) => {
    isFileOverDropZone.value = false;

    const file = event.dataTransfer.files[0]
    const filePath = window.electronAPI.getFilePath(file);

    addTab(filePath);

    if (router.currentRoute.value.path !== "/result") {
        router.push("/result");
    }
}

const handleImportClick = () => {
    window.electronAPI.openImportFileDialog();
}

const handleGraphDrop = async (event) => {
    isFileOverDropZone.value = false;
    isLoading.value = true;

    try {
        const file = event.dataTransfer.files[0];
        const filePath = window.electronAPI.getFilePath(file);

        const fileExtension = filePath.split('.').pop()?.toLowerCase() || '';
        if (fileExtension === TSV_FILE_FILE_EXTENSION) {
            const isFileValid = await linkPlasmidResults(filePath)
            if (!isFileValid) emit('showAlertBox', "The uploaded tsv file length does not match the current genetics data")
        } else {
            emit('showAlertBox', "Plasmid data file must be of type .tsv!")
        }
    } finally {
        isLoading.value = false;
    }
};
</script>

<template>
    <div v-if="!isInPlasmidGraphZone" class="container drop-zone-container" :class="{ 'file-hover': isHovering }"
        @dragover.prevent="isFileOverDropZone = true" @dragleave.prevent="isFileOverDropZone = false"
        @drop.prevent="handleDrop" @click="handleImportClick">
        <svg width="30%" height="30%" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="0.5"
            stroke-linecap="round" stroke-linejoin="round" class="dragAndDropIcone">
            <rect x="3" y="3" width="18" height="18" rx="4" class="dotted-rectangle" />
            <rect x="3" y="3" width="18" height="18" rx="4" class="line-rectangle" />

            <line x1="12" y1="8" x2="12" y2="16" style="stroke-dasharray: 0;" />
            <line x1="8" y1="12" x2="16" y2="12" style="stroke-dasharray: 0;" />
        </svg>
    </div>

    <div v-else class="graph-drop-zone" :class="{ 'file-hover': isHovering }"
        @dragover.prevent="isFileOverDropZone = true" @dragleave.prevent="isFileOverDropZone = false"
        @drop.prevent="handleGraphDrop">

        <div class="drop-label-container">
            <span class="drop-text" :class="{ 'visible': showHelper }">Drop a valid .tsv file here</span>
        </div>
    </div>
</template>

<style>
.container {
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;

    user-select: none;
    cursor: default;
}

.drop-zone-container {
    cursor: pointer;
}


.dragAndDropIcone {
    display: flex;
    color: var(--primary-color) !important;
}

.dragAndDropIcone rect {
    fill: none;
    stroke: currentColor;
    stroke-width: 0.5;
}

.dotted-rectangle {
    stroke-dasharray: 0.1 1.2;
}

.line-rectangle {
    stroke-dasharray: 80;
    stroke-dashoffset: 80;
    transition: stroke-dashoffset 0.2s ease-in;
}

.file-hover .line-rectangle {
    stroke-dashoffset: 0;
}

.dragAndDropIcone line {
    transform-origin: center;
    transition: transform 0.5s cubic-bezier(0.68, -0.6, 0.32, 1.8)
}

.file-hover .dragAndDropIcone line {
    transform: scale(1.2);
}

/*Partie graphique*/
.graph-drop-zone {
    position: absolute;
    inset: 0;
    z-index: 10;
    pointer-events: auto;
    /* Indispensable pour capturer le drop */

    user-select: none;
    cursor: default;
}

.drop-label-container {
    position: absolute;
    width: 100%;

    top: 20%;
    display: flex;
    justify-content: center;
}

.drop-text {
    color: var(--primary-color);

    font-size: 0.75rem;
    text-transform: uppercase;
    opacity: 0;
    transition: all 0.3s ease;

    border: 1px dashed rgba(0, 182, 255, 0.3);
    padding: 4px 12px;
    border-radius: 20px;

    transition: opacity 1 ease-in;
}

.drop-text.visible {
    opacity: 0.4;
}

.file-hover .drop-text {
    opacity: 1;
    transform: scale(1.05);
    border-color: var(--primary-color);
    background-color: var(--background-color);
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}
</style>
