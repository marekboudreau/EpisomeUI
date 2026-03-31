<script setup lang="ts">
import { useTabs } from '@/composable/useTabs';

const activeTab = defineModel<number>();
const {saveTabState, addTab, tabs, showTab} = useTabs()

const switchTab = (tab: number) => {//peut etre mettre tout dans le useTabs pour centraliser ce serais peut etre mieux
    saveTabState(activeTab.value || 0)
    showTab(tab)
    activeTab.value = tab
}
</script>

<template>
    <div class="tab-bar">
        <div class="tab-list">
            <div v-for="(tab, index) in tabs" :key="tab.filePath" class="tab" :class="{'inactive-tab' : activeTab !== index}" @click="switchTab(index)">
                <p class="text">tab</p>
            </div>
        </div>

        <div class="add-tab-section">
            <span class="pi pi-plus plus-text"></span>
        </div>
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
} 
.inactive-tab{
    box-shadow: 0 -4px 5px rgba(0, 0, 0, 0), inset 0 4px 5px rgba(0, 0, 0, 0.6);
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

.tab-list:hover .add-tab-section{
    width: 3%;
}
.tab-bar:has(.add-tab-section:hover) .tab-list{
    width: 95%;
}

.plus-text{
    opacity: 0;
}
.add-tab-section:hover .plus-text,
.tab-bar:has(.tab-list:hover) .plus-text {
    opacity: 1;
}
</style>