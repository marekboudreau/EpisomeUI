<script setup lang="ts">
import type { Option } from '@/types/contextMenuType';

const props = defineProps<{
    options: Option[];
}>();
</script>

<template>
    <div class="suggestion-box">
        <div class="bubble-wrapper">
            <div 
                v-for="option in options" 
                :key="option.label" 
                class="suggestion-item" 
                @click="option.action"
            >
                <p>{{ option.label }}</p>
            </div>
        </div>
    </div>
</template>

<style scoped>
.suggestion-box {
    width: 300px;
    overflow: visible; 
}

.bubble-wrapper {
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(12px) saturate(180%);
    -webkit-backdrop-filter: blur(12px) saturate(180%);
    border: 1px solid rgba(var(--border-color), 0.2);
    border-radius: 20px;
    padding: 8px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
    
    display: flex;
    flex-direction: column;
    gap: 4px;
    transform-origin: bottom center;
    animation: bubble-entrance 0.6s forwards;
}

.suggestion-item {
    padding: 12px 16px;
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.2s ease;
    background: transparent;
}

.suggestion-item:hover {
    background: rgba(255, 255, 255, 0.15);
    transform: translateX(4px);
}

.suggestion-item p {
    margin: 0;
    color: var(--text-color);
    font-size: 0.95rem;
    font-weight: 500;
}


/*ANIMATIONS*/
@keyframes bubble-entrance {
    0% {
        opacity: 0;
        transform: scale(0.3, 0);
    }
    40% {
        opacity: 1;
        transform: scale(0.8, 1.2); /* S'étire vers le haut, devient plus fin */
    }
    60% {
        transform: scale(1.1, 0.9); /* S'écrase un peu à l'impact imaginaire */
    }
    80% {
        transform: scale(0.95, 1.05); /* Petit rebond final */
    }
    100% {
        opacity: 1;
        transform: scale(1, 1);
    }
}

</style>
