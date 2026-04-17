<script setup lang="ts">
import { useTabs } from '@/composable/useTabs';
import { ref } from 'vue';
import ContextMenu from './ContextMenu.vue';
import { useWindowSize } from '@/composable/useWindowSize';
import { useTabStore } from '@/stores/tabStore';

const {getTabNumber, tabs, activeTab} = useTabStore()
const {addEmptyTab, showTab, deleteTab, switchTab} = useTabs()
const {height} = useWindowSize()

const menuRef = ref();
const targetIndex = ref(0);
const isSwitching = ref(false);

const draggedTabIndex = ref<number | null>(null);
const mousedownTabIndex = ref<number | null>(null);

const draggedWidth = ref(0);
const draggedHeight = ref(0);
const left = ref(0);
const top = ref(0);
const offset = { x: 0, y: 0 };

const menuOptions = [
    {
        label: "delete",
        action: () => {deleteTab(targetIndex.value)}
    }
]

const handleRightClick = (event: MouseEvent, index: number) => {
    targetIndex.value = index
    menuRef.value.open(event);
}

//logique de deplacement des tabs
const handleTabBarMouseEnter = () => {
    if (mousedownTabIndex.value === null && draggedTabIndex.value !== null) {
        const indexToRestore = draggedTabIndex.value;
        draggedTabIndex.value = null;
        mousedownTabIndex.value = indexToRestore
    }
}
const handleMouseEnter = async (event: MouseEvent, index: number) => {
    if (mousedownTabIndex.value === null || mousedownTabIndex.value === index || isSwitching.value) return;

    const placeBefore = index < mousedownTabIndex.value;
    console.log("placeBefore: " + placeBefore)
    const newIndex = switchTab(mousedownTabIndex.value, index, placeBefore);
    mousedownTabIndex.value = newIndex;
    isSwitching.value = true
}

const handleDragStart = (event: MouseEvent, index: number) => {
    console.log("drag start")
    if (event.button !== 0) return;
    if(getTabNumber() === 1) return;
    
    mousedownTabIndex.value = index;

    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    draggedWidth.value = rect.width;
    draggedHeight.value = rect.height;

    offset.x = event.clientX - rect.left;
    offset.y = event.clientY - rect.top;

    window.addEventListener('mousemove', updateGrabbedTabPosition);
    window.addEventListener('mouseup', handleMouseUp);
}
const updateGrabbedTabPosition = (event: MouseEvent) => {
    const mouseX = event.clientX;
    const mouseY = event.clientY

    const center = height.value/2;
    const centerZonesize = center / 3

    if (mousedownTabIndex.value !== null && mouseY > 25) {
        draggedTabIndex.value = mousedownTabIndex.value;
        mousedownTabIndex.value = null;

        const tabToShow = getTabNumber() >= 2 && draggedTabIndex.value === 0 ? 1 : Math.max(0, draggedTabIndex.value - 1)
        showTab(tabToShow)
    }
    if (draggedTabIndex.value !== null) {
        left.value = mouseX - offset.x;
        top.value = mouseY - offset.y;
/*
        //si on sapproche du centre, combiner les tabs
        if(mouseY >= center - centerZonesize && mouseY <= center + centerZonesize){
            if(!isTabInCenter){
                isTabInCenter = true;
                combineTabs(draggedTabIndex.value)
            }
        }else{isTabInCenter = false}*/
    }
}
const handleMouseUp = () => {
    draggedTabIndex.value = null;
    mousedownTabIndex.value = null;
    isSwitching.value = false

    window.removeEventListener('mousemove', updateGrabbedTabPosition);
    window.removeEventListener('mouseup', handleMouseUp);
}
</script>

<template>
    <div class="tab-bar">
        <TransitionGroup name="tabs" tag="div" class="tab-list" @mouseenter="handleTabBarMouseEnter">
            <template v-for="(tab, index) in tabs" :key="tab.id">
                <div v-if="!tab.isCombined"
                    class="tab" :class="{'inactive-tab' : activeTab !== index, 'dragged-tab' : draggedTabIndex === index && mousedownTabIndex === null}"
                    @click="showTab(index)" @contextmenu.prevent="handleRightClick($event, index)"
                    @mousedown="handleDragStart($event, index)" @mouseenter="handleMouseEnter($event, index)">

                        <p class="text">{{ tab.name }}</p>
                </div>
            </template>
        </TransitionGroup>
        
        <div class="add-tab-section" @click="addEmptyTab">
            <span class="pi pi-plus plus-text"></span>
        </div>

        <ContextMenu ref="menuRef" :options="menuOptions" />
    </div>
</template>

<style>
.tab-bar{
    display: flex;
    width: 100%;
    height: 25px;


    background-color: var(--top-bar-background-color);
}
.tab-list{
    position: relative;

    display: flex;
    flex-direction: row;

    width: 100%;
    height: 100%;

    transition: width 0.15s ease-out;
}
.tab-list:hover{
    width: 97%;
}

.tab{
    all: unset;
    display: flex;
    flex: 1;

    height: 100%;
    justify-content: center;
    align-items: center;

    background-color: var(--background-color);
    box-shadow: 0 -4px 5px rgba(0, 0, 0, 1), inset 0 4px 5px rgba(0, 0, 0, 0);
    border-radius: 10px 10px 0 0;

    cursor: pointer;

    transition: box-shadow 0.2s ease;

    user-select: none; 
    -webkit-user-select: none;

    transition: box-shadow 0.2s ease, background-color 0.2s ease, border-radius 0.2s ease;
} 
.inactive-tab{
    box-shadow: 0 -4px 5px rgba(0, 0, 0, 0), inset 0 4px 5px rgba(0, 0, 0, 0.6);
}
.dragged-tab{
    position: fixed;

    left: v-bind(left + 'px');
    top: v-bind(top + 'px');

    width: v-bind(draggedWidth + 'px');
    height: v-bind(draggedHeight + 'px');

    background: rgba(128, 128, 128, 0.15) !important;
    backdrop-filter: blur(3px) !important;
    border-radius: 30px !important;
    border: 1px solid var(--dark-grey-color) !important;
    box-shadow: 0 4px 12px rgba(0,0,0,0.5) !important;
    z-index: 9999;

    pointer-events: none;
}

.text{
    margin: 0;
    padding: 0;
    font-size: 17px;
    user-select: none;
}

.add-tab-section{
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 1;
    width: 0;

    cursor: pointer;
}
.add-tab-section:hover{
    width: 5%;
}
.add-tab-section:active{
    width: 4%;
}

.tab-list:hover .add-tab-section{
    width: 3%;
}
.tab-bar:has(.add-tab-section:hover) .tab-list{
    width: 95%;
}
.tab-bar:has(.add-tab-section:active) .tab-list {
    width: 96%;
}

.plus-text{
    opacity: 0;
}
.add-tab-section:hover .plus-text,
.tab-bar:has(.tab-list:hover) .plus-text {
    opacity: 1;
}

/*Transitions pour les tabs*/
.tabs-enter-from{
    opacity: 0;
    transform: translateX(30px);
    /*transform: scaleX(0.1);*/
}
.tabs-enter-active {
    transition: all 0.3s ease-out;
}
.tabs-enter-to {
    opacity: 1;
    transform: translateX(0);
}


.tabs-move {
  transition: transform 0.3s ease;
}


.tabs-leave-from {
    opacity: 1;
    max-width: 300px;
    flex: 1;
}
.tabs-leave-active {
    transition: all 0.3s ease-out;

    overflow: hidden;
    white-space: nowrap;
    max-width: 300px;
}
.tabs-leave-to {
    opacity: 0;
    width: 0;
    flex: 0;
}
</style>