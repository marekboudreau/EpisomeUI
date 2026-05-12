<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useTabStore } from '@/stores/tabStore';
import { useTsvConverter } from '@/composable/useTsvConverter';

const { tabs, activeTab } = useTabStore();
const { downloadTSV } = useTsvConverter();

const isDownloading = ref(false);
const downloadProgress = ref(0);

onMounted(() => {
    window.electronAPI.onDownloadProgress((data: { progress: number }) => {
        downloadProgress.value = Math.round(data.progress * 0.9);
    });
});

const downloadFilterResults = async () => {
    const tab = tabs.value[activeTab.value];
    if (!tab || !tab.filePath || isDownloading.value) return;

    isDownloading.value = true;
    downloadProgress.value = 0;

    try {
        const plasmidPath = tab.plasmidDataReader?.getFilePath();
        const genes = await tab.reader.getGenesInRegions(tab.filePath, tab.plasmidFilterRegions, plasmidPath);

        if (genes.length === 0) {
            alert("No genes found in the current filtered regions.");
            return;
        }

        await downloadTSV(genes, `${tab.name}_filtered_results.tsv`, (p) => {
            downloadProgress.value = Math.round(p);
        });
    } finally {
        // Defer the state reset so the large TSV string is dropped on the next
        // microtask. Without this, hitting Cancel triggers a synchronous major GC
        // (multi-MB string + filtered gene list) right as the dialog closes,
        // which is what produced the "laggy moment" the user reported.
        await new Promise(resolve => setTimeout(resolve, 0));
        isDownloading.value = false;
        downloadProgress.value = 0;
    }
}
</script>

<template>
    <div class="button-wrapper">
        <div class="tooltip" v-if="!isDownloading">Download results as .tsv</div>
        <button 
            class="download-btn" 
            :class="{ 'is-loading': isDownloading }" 
            @click="downloadFilterResults"
        >
            <div 
                v-if="isDownloading" 
                class="progress-fill" 
                :style="{ width: downloadProgress + '%' }"
            ></div>

            <div class="content-layer">
                <span v-if="!isDownloading" class="pi pi-download"></span>
                <span v-else class="progress-text">{{ downloadProgress }}%</span>
            </div>
        </button>
    </div>
</template>

<style scoped>
.button-wrapper {
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
}

.download-btn {
    position: relative;
    width: 60px;
    height: 60px;
    border-radius: 30px;
    border: none;
    outline: none;
    cursor: pointer;
    background: linear-gradient(145deg, var(--primary-color), #4a86e8);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    overflow: hidden;
}

.download-btn.is-loading {
    width: 200px;
    background: #ffffff;
    border: 2px solid #4a86e8;
    cursor: wait;
    transform: scale(1);
    box-shadow: 0 2px 10px rgba(74, 134, 232, 0.2);
}

.download-btn:hover:not(.is-loading) {
    transform: scale(1.05);
}

.progress-fill {
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    background: #4a86e8;
    transition: width 0.3s ease;
    z-index: 1;
}

.content-layer {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    mix-blend-mode: difference;
    color: white;
    font-weight: bold;
}

.progress-text {
    font-size: 0.9rem;
    letter-spacing: 0.5px;
}

.pi-download {
    font-size: 1.4rem;
}

.tooltip {
    position: absolute;
    bottom: calc(100% + 15px);
    background: rgba(0, 0, 0, 0.8);
    color: white;
    padding: 6px 12px;
    border-radius: 8px;
    font-size: 0.8rem;
    white-space: nowrap;
    opacity: 0;
    transition: opacity 0.3s;
    pointer-events: none;
}

.button-wrapper:hover .tooltip {
    opacity: 1;
}
</style>