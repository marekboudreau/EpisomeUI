<script setup lang="ts">
import { computed, type ComputedRef, onMounted, onUnmounted, ref, watch } from 'vue';
import GeneArrow from '../components/GeneArrow.vue';
import {geneReaderService} from '@/services/geneReaderService';
import type { Gene } from '@/types/geneType';
import ScaleBar from '@/components/ScaleBar.vue';
import { useNavigation } from '../composable/useNavigation';
import { getArrowPose } from '@/utils/coordinateMapper';
import KeyLegend from '@/components/keyLegend.vue';
import TabBar from '@/components/TabBar.vue';
import { useTabs } from '@/composable/useTabs';
import Homepage from './Homepage.vue';

const { min, max, handleHorizontalScroll, isCtrlPressed, handleDrag, handleMousedown, handleMouseup, isDragging, isShiftPressed, isAnyGeneSelected} = useNavigation();
const {activeTab, isCurrentTabDefined, tabs} = useTabs();

//const genes: ComputedRef<Gene[]> = computed(() => geneReaderService.genes.value);

watch([min, max, activeTab], () => {
    const currentTab = tabs.value[activeTab.value];
    if (currentTab && currentTab.reader) {
        currentTab.reader.updateGenes(min.value, max.value);
    }

    tabs.value.forEach(tab => {
        if (tab.isCombined) {
            tab.reader.updateGenes(min.value, max.value);
        }
    });
});

//faire une liste de tabstate au lieu de juste tabstate et loop dedans en flex-direction column. ensuite, loop dans les genes de tabstate et continuer  normalement. 
</script>

<template>
    <div class="page-wrapper">
        <TabBar v-model="activeTab"/>

        <div v-if="isCurrentTabDefined" class="container" :class="{'is-dragging': isDragging}" @wheel="handleHorizontalScroll" @mousedown="handleMousedown" @mousemove="handleDrag" @mouseup="handleMouseup" @mouseleave="handleMouseup">
            
            <template v-for="(tab, index) in tabs" :key="tab.id">
                <div v-if="tab.reader.tabIndex === activeTab" class="viewer-area">
                    <div class="arrow-container">
                        <div v-for="gene in tab.reader.genes.value" :key="`${gene.type}-${gene.firstNucleoid}-${gene.lastNucleoid}-${gene.name}`" style="position: absolute; width: 100%; left: 0;">
                            <GeneArrow :gene="gene" :range-max="max" :range-min="min" :left-pos="getArrowPose(gene.firstNucleoid, min, max)" :is-any-gene-selected="isAnyGeneSelected"/>
                        </div>  
                    </div>
                </div>
                <ScaleBar :genes="tab.reader.genes.value" :min="min" :max="max" :is-gene-selected="isAnyGeneSelected"/>
            </template>

            <KeyLegend :is-ctrl-pressed="isCtrlPressed" :is-shift-pressed="isShiftPressed"/>
        </div>
        <div v-else class="container">
            <Homepage/>
        </div>
    </div>
</template>
<style>
.page-wrapper{
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
}
.container{
    position: relative;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center; 
    padding: 0 40px;
    box-sizing: border-box;
}
.container.is-dragging {
    user-select: none;
    -webkit-user-select: none;
    cursor: grabbing !important;
}
.viewer-area {
    position: relative;
    width: 100%;
    height: 100px;
}
.arrow-container{
    position: absolute;
    display: flex;
    flex-direction: row;
    width: 100%;
    top: 50%; 
    transform: translateY(-50%);
}
.arrow-container > div {
    position: absolute;
}

</style>
