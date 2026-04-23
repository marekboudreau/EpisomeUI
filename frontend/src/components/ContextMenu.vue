<script setup lang="ts">
import type { Option } from '@/types/contextMenuType';
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

const isClosing = ref(false);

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
    isClosing.value = true;
    
    setTimeout(() => {
        visible.value = false;
        isClosing.value = false;
    }, 200);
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
    <div v-if="visible" class="context-menu" :class="{ 'context-menu-closing': isClosing }" :key="x + y">
        <div v-for="option in options" :key="option.label" class="menu-item" :class="{'delete-item': option.label.toLowerCase() === 'delete'}" @click="option.action">
            <p>{{ option.label }}</p>
        </div>
    </div>
</template>

<style>
.context-menu {
    position: fixed;
    z-index: 1000;
    width: 150px;

    transform: scaleX(1);
    transform-origin: left center;

    top: v-bind(top);
    left: v-bind(left);

    background: rgba(128, 128, 128, 0.15);
    backdrop-filter: blur(4px);
    border: 1px solid var(--scale-line-color);
    border-radius: 30px;

    box-shadow: 0 4px 12px rgba(0,0,0,0.5);
    overflow: hidden;

    animation: entrance-animation 0.3s linear forwards;

    transition: 
        width 0.3s cubic-bezier(0.15, 1.8, 0.4, 1),
        margin-left 0.3s cubic-bezier(0.15, 1.8, 0.4, 1),
        transform 0.3s cubic-bezier(0.15, 1.8, 0.4, 1);
}
.context-menu:hover{
    width: 170px;
    margin-left: -10px;
    transform: scaleX(1.05);
}
.context-menu-closing {
    transform-origin: center center !important;
    animation: closing-animation 0.17s ease-in forwards !important;
    pointer-events: none;
}

.menu-item {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;

    width: 100%;
    height: 40px;

    cursor: pointer;
    font-size: 20px;
}
.menu-item:hover {
    background: color-mix(in srgb, var(--primary-color), transparent 50%);
}
.delete-item:hover {
    background: color-mix(in srgb, var(--red-arrow-color), transparent 50%);
}

.menu-item p{
    margin: 0;
}

/*Animations*/
@keyframes entrance-animation{
    0%  {transform: scaleX(0)}
    40% {transform: scaleX(1.2)}
    70% {transform: scaleX(0.9)}
    100%{transform: scaleX(1)}
}

@keyframes closing-animation{
    0% {transform: scaleX(1)}
    40% {transform: scaleX(1.5)}
    100% {transform: scaleX(0)}
}
</style>