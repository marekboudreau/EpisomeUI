<script setup lang="ts">
import ScaleBar from '@/components/ScaleBar.vue';
import { useNavigation } from '../composable/useNavigation';
import { getArrowPose } from '@/utils/coordinateMapper';
import KeyLegend from '@/components/keyLegend.vue';
import TabBar from '@/components/TabBar.vue';
import Homepage from './Homepage.vue';
import { useTabStore } from '@/stores/tabStore';
import GeneArrow from '@/components/GeneArrow.vue'


const { min, max, handleHorizontalScroll, isCtrlPressed, handleDrag, handleMousedown, handleMouseup, isDragging, isShiftPressed, isAnyGeneSelected} = useNavigation();
const {isCurrentTabDefined, layersToShow, activeTab} = useTabStore()
</script>

<template>
    <div class="page-wrapper">
        <TabBar v-model="activeTab"/>

        <div v-if="isCurrentTabDefined" class="container" :class="{'is-dragging': isDragging}" @wheel="handleHorizontalScroll" @mousedown="handleMousedown" @mousemove="handleDrag" @mouseup="handleMouseup" @mouseleave="handleMouseup">
            
            <template v-for="(tab, index) in layersToShow" :key="tab.id">
                <div v-if="tab.reader.tabIndex === activeTab" class="viewer-area">
                    <div class="arrow-container">
                        <div v-for="gene in tab.reader.genes.value" :key="`${gene.type}-${gene.firstNucleoid}-${gene.lastNucleoid}-${gene.name}`" style="position: absolute; width: 100%; left: 0;">
                            <GeneArrow :gene="gene" :range-max="max" :range-min="min" :left-pos="getArrowPose(gene.firstNucleoid, min, max)" :is-any-gene-selected="isAnyGeneSelected"/>
                        </div>  
                    </div>
                </div>
            </template>
            <ScaleBar :genes="layersToShow[activeTab]!.reader.genes.value" :min="min" :max="max" :is-gene-selected="isAnyGeneSelected"/> <!--TODO: utiliser tabstore au lieu de props si possible-->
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
