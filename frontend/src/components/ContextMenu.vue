<script setup lang="ts">
import type { Option } from '@/types/contextMenuType';
import { computed, onMounted, onUnmounted, ref } from 'vue';

const props = defineProps<{
    options: Option[];
}>();

const visible = ref(false);
const x = ref(0);
const y = ref(0);

const open = (event: MouseEvent) => {
    event.preventDefault();
    x.value = event.clientX;
    y.value = event.clientY;
    visible.value = true;
};
const close = () => {
    visible.value = false
}

const top = computed(() => {
    return y.value + 'px'
})
const left = computed(() => {
    return x.value + 'px'
})

defineExpose({ open });

onMounted(() => {
    window.addEventListener('click', close);
});
onUnmounted(() => {
    window.removeEventListener('click', close);
});
</script>

<template>
    <div v-if="visible" class="context-menu">
        <div v-for="option in options" :key="option.label" class="menu-item" @click="option.action">
            <p>{{ option.label }}</p>
        </div>
    </div>
</template>

<style>
.context-menu {
    position: fixed;
    z-index: 1000;
    background: var(--background-color);
    border: 1px solid var(--border-color);
    box-shadow: 0 4px 12px rgba(0,0,0,0.5);
    border-radius: 6px;
    padding: 5px 0;
    min-width: 150px;
    top: v-bind(top);
    left: v-bind(left);
}
.menu-item {
    padding: 8px 12px;
    cursor: pointer;
    font-size: 14px;
    display: flex;
    align-items: center;
    gap: 8px;
}
.menu-item:hover {
    background-color: var(--primary-color);
    color: white;
}
</style>