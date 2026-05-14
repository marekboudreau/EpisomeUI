<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import type { Option } from '@/types/contextMenuType';

const ITEM_HEIGHT = 50;
const GAP = 4;
const PADDING = 8;

const emit = defineEmits(['close']);
const props = defineProps<{
    options: Option[];
}>();

const hoveredIndex = ref(0);

watch(() => props.options, (newOptions) => {
    if (hoveredIndex.value >= newOptions.length) {
        hoveredIndex.value = Math.max(0, newOptions.length - 1);
    }
}, { deep: true });

const selectorStyle = computed(() => {
    if (hoveredIndex.value === -1 || props.options.length === 0) return { opacity: 0, transform: 'translateY(0) scaleX(1)' };
    const activeOption = props.options[hoveredIndex.value];
    
    let top = PADDING + (hoveredIndex.value * (ITEM_HEIGHT + GAP));
    let height = ITEM_HEIGHT;
    let borderRadius = '0px';
    
    if (props.options.length === 1) {
        top = 0;
        height = ITEM_HEIGHT + (PADDING * 2);
        borderRadius = '20px';
    }else{
        if (hoveredIndex.value === 0) {
            top = 0;
            height = ITEM_HEIGHT + PADDING;
            borderRadius = '20px 20px 0 0';
        } else if (hoveredIndex.value === props.options.length - 1) {
            height = ITEM_HEIGHT + PADDING;
            borderRadius = '0 0 20px 20px';
        }
    }
    
    return {
        opacity: 1,
        transform: `translateY(${top}px)`,
        height: `${height}px`,
        borderRadius,
        background: 'color-mix(in srgb, var(--primary-color), transparent 60%)'
    };
});

const navUp = ()=>{
    if(hoveredIndex.value > 0){
        hoveredIndex.value --;
    }
}
const navDown = ()=>{
    if(hoveredIndex.value < props.options.length - 1){
        hoveredIndex.value ++;
    }
}

const validateChoice = async () => {
    const option = props.options[hoveredIndex.value];
    if (!option) return;

    const shouldClose = await option.action();
    if (shouldClose !== false) emit('close');
}
const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowUp') navUp();
    if (e.key === 'ArrowDown') navDown();
    if (e.key === 'Enter') validateChoice();
};

onMounted(() => {
    window.addEventListener('keydown', handleKeyDown);
});

onUnmounted(() => {
    window.removeEventListener('keydown', handleKeyDown);
});
</script>

<template>
    <div class="suggestion-box">
        <div class="bubble-wrapper">
            <div class="selector-bg" :class="{ 'is-error': options[hoveredIndex]?.isError }" :style="selectorStyle"></div>

            <div 
                v-for="(option, index) in options" 
                :key="option.label" 
                class="suggestion-item" 
                :class="{ 'is-active': hoveredIndex === index, 'is-error': option.isError }"
                @mouseenter="hoveredIndex = index"
                @click="validateChoice"
            >
                <p v-html="option.label"></p>
            </div>
        </div>
    </div>
</template>

<style scoped>
.suggestion-box {
    width: 300px;
    overflow: visible; 
    pointer-events: auto;
}

.suggestion-box * {
    box-sizing: border-box;
}

.bubble-wrapper {
    position: relative;
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(12px) saturate(180%);
    -webkit-backdrop-filter: blur(12px) saturate(180%);
    border: 1px solid rgba(var(--primary-color), 0.2);
    border-radius: 20px;
    padding: 8px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
    
    display: flex;
    flex-direction: column;
    gap: 4px;
    transform-origin: bottom center;
}

.selector-bg {
    position: absolute;
    top: 0;
    left: -1px;
    right: -1px;
    height: 50px;
    background: rgba(255, 255, 255, 0.3);
    border: 1px solid var(--primary-color);
    border-radius: 12px;
    pointer-events: none;
    z-index: 0;
    overflow: hidden;
    
    transition: 
        transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), 
        height 0.4s cubic-bezier(0.34, 1.56, 0.64, 1),
        border-radius 0.4s cubic-bezier(0.34, 1.56, 0.64, 1),
        opacity 0.2s ease;
}

.selector-bg::after {
    content: '';
    position: absolute;
    inset: 0;
    background: #ff4d4d;
    opacity: 0;
    transition: opacity 0.35s ease;
}

.selector-bg.is-error::after {
    opacity: 1;
}

.suggestion-item {
    position: relative;
    z-index: 1;

    display: flex;
    align-items: center; 

    height: 50px;
    padding: 2px 16px;
    border-radius: 12px;

    cursor: pointer;
    background: transparent;

    transition: transform 0.2s ease, background 0.2s ease;
}

.suggestion-item.is-active {
    transform: translateX(4px) !important
}

.suggestion-item p {
    margin: 0;
    color: var(--text-color);
    font-size: 0.95rem;
    font-weight: 500;
    line-height: 1.2;
}

.suggestion-item.is-error p {
    animation: shake-text 0.35s ease;
}

.bubble-enter-active {
    transition: opacity 0.6s;
}

.bubble-leave-active {
    transition: opacity 0.3s;
}

.bubble-enter-from,
.bubble-leave-to {
    opacity: 0;
}

.bubble-enter-active .bubble-wrapper {
    animation: bubble-entrance 0.6s ease-out;
}

.bubble-leave-active .bubble-wrapper {
    animation: bubble-exit 0.3s ease-in forwards;
}

.suggestion-item p :deep(.highlight) {
    color: #ff4d4d;
    font-weight: bold;
}
/*ANIMATIONS*/
@keyframes bubble-entrance {
    0% {opacity: 0;transform: scale(0, 0);}
    40% {opacity: 1; transform: scale(0.8, 1.05);}
    70% {transform: scale(1.1, 0.9);}
    100% {transform: scale(1, 1)}
}

@keyframes bubble-exit {
    0% {opacity: 1; transform: scale(1, 1);}
    30% {transform: scale(1.05, 0.95);}
    100% {opacity: 0; transform: scale(0.3, 0);}
}

@keyframes shake-text {
    0%, 100% { transform: translateX(0); }
    20% { transform: translateX(-4px); }
    40% { transform: translateX(4px); }
    60% { transform: translateX(-3px); }
    80% { transform: translateX(3px); }
}

</style>
