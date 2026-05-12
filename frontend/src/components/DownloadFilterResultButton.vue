<script setup lang="ts">
import { useTabStore } from '@/stores/tabStore';
import { useTsvConverter } from '@/composable/useTsvConverter';

const { tabs, activeTab } = useTabStore();
const { downloadTSV } = useTsvConverter();

const downloadFilterResults = async () => {
    const tab = tabs.value[activeTab.value];
    if (!tab || !tab.filePath) return;

    const plasmidPath = tab.plasmidDataReader?.getFilePath();
    const genes = await tab.reader.getGenesInRegions(tab.filePath, tab.plasmidFilterRegions, plasmidPath);

    if (genes.length === 0) {
        alert("No genes found in the current filtered regions.");
        return;
    }

    downloadTSV(genes, `${tab.name}_filtered_results.tsv`);
}
</script>

<template>
    <div class="button-wrapper">
        <div class="tooltip">download filter results as .tsv file</div>
        <button class="download-btn" @click="downloadFilterResults">
            <span class="pi pi-download"></span>
        </button>
    </div>
</template>

<style scoped>
.button-wrapper {
    position: relative;
    display: flex;
    justify-content: center;
}

.tooltip {
    position: absolute;
    bottom: calc(100% + 14px);
    background: rgba(30, 30, 30, 0.85);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: #ffffff;
    padding: 8px 16px;
    border-radius: 12px;
    font-size: 0.9rem;
    font-weight: 500;
    white-space: nowrap;
    pointer-events: none;
    opacity: 0;
    transform: translateY(10px) scale(0.95);
    transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    z-index: 10;
}

.tooltip::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border-width: 6px;
    border-style: solid;
    border-color: rgba(30, 30, 30, 0.85) transparent transparent transparent;
}

.button-wrapper:hover .tooltip {
    opacity: 1;
    transform: translateY(0) scale(1);
}

.download-btn {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    border: none;
    outline: none;
    cursor: pointer;
    pointer-events: auto;

    background: linear-gradient(145deg, var(--primary-color), #4a86e8);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
    transition: transform 0.2s ease;
}

.download-btn:hover {
    transform: scale(1.05);
}

.pi {
    font-size: 1.2rem;
    font-weight: bold;
}
</style>