<script setup lang="ts">
import { computed} from 'vue';
import TabBar from '@/components/TabBar.vue';
import { useTabs } from '@/composable/useTabs';
import Homepage from './Homepage.vue';
import TabContent from '@/components/TabContent.vue';

const { activeTab, tabs, isCurrentTabDefined } = useTabs();
const currentTab = computed(() => tabs.value[activeTab.value]);
</script>

<template>
    <div class="page-wrapper">
        <TabBar v-model="activeTab"/>

        <div v-if="isCurrentTabDefined && currentTab" class="content-area">
            <TabContent :key="currentTab.id" :tab="currentTab" />
        </div>

        <div v-else class="content-area">
            <Homepage/>
        </div>
    </div>
</template>

<style>
.page-wrapper {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
}
.content-area {
    flex: 1;
    width: 100%;
    display: flex;
    flex-direction: column;
}
</style>
