<script setup lang="ts">
import { useTabs } from '@/composable/useTabs';

const activeTab = defineModel<number>();
const {saveTabState, addTab} = useTabs();
</script>

<template>
    <div class="tab-bar">
        <div class="tab-list">
            <div class="tab" @click="activeTab = 0">
                <p class="text">tab</p>
            </div>
            <div class="tab" @click="activeTab = 1">
                <p class="text">tab 2</p>
            </div>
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
    width: 95%;
}
.tab{
    all: unset;
    display: flex;
    flex: 1;

    height: 100%;
    justify-content: center;
    align-items: center;

    background-color: var(--background-color);
    box-shadow: 0 -2px 5px rgba(0,0,0,0.1);
    border-radius: 10px 10px 0 0;

    cursor: pointer;
}
.text{
    margin: 0;
    padding: 0;
    font-size: 17px;
}
</style>