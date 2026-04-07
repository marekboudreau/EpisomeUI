<script setup lang="ts">
//deleter et remettre fais une barre vide, ajouter animation au delete, faire que au relachement du clique la section + revienne taille normal
import { useTabs } from '@/composable/useTabs';
import { computed, nextTick, ref } from 'vue';
import ContextMenu from './ContextMenu.vue';


const {addEmptyTab, tabs, showTab, activeTab, deleteTab, changeTabOrder} = useTabs()
const menuRef = ref();
const targetIndex = ref(0);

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
const handleMouseEnter = async (index: number) => {
    console.log("handlemouseenter default")
    if(draggedTabIndex.value === null || draggedTabIndex.value === index) return
    console.log("handlemouseenter reel")

    const draggedTabIndexValue = draggedTabIndex.value 
    draggedTabIndex.value = null;

    changeTabOrder(draggedTabIndexValue, index)
    
    //await nextTick();

    mousedownTabIndex.value = index;
}

const handleDragStart = (event: MouseEvent, index: number) => {
    if (event.button !== 0) return;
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

    if (mousedownTabIndex.value !== null) {
        draggedTabIndex.value = mousedownTabIndex.value;
        mousedownTabIndex.value = null;
    }
    if (draggedTabIndex.value !== null) {
        left.value = event.clientX - offset.x;
        top.value = event.clientY - offset.y;
    }
}
const handleMouseUp = () => {
    draggedTabIndex.value = null;
    mousedownTabIndex.value = null;

    window.removeEventListener('mousemove', updateGrabbedTabPosition);
    window.removeEventListener('mouseup', handleMouseUp);
}
</script>

<template>
    <div class="tab-bar">
        <TransitionGroup name="tabs" tag="div" class="tab-list">
            <div v-for="(tab, index) in tabs" :key="tab.id"
                class="tab" :class="{'inactive-tab' : activeTab !== index, 'dragged-tab' : draggedTabIndex === index}"
                @click="showTab(index)" @contextmenu.prevent="handleRightClick($event, index)"
                @mousedown="handleDragStart($event, index)" @mouseenter="handleMouseEnter(index)">

                    <p class="text">{{ tab.name }}</p>
            </div>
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

    pointer-events: none;
}

.text{
    margin: 0;
    padding: 0;
    font-size: 17px;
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