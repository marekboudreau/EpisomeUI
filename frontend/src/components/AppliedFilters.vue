<script setup lang="ts">
import { useFilters } from '@/composable/useFilters';
import { computed, nextTick, ref, watch } from 'vue';
import { GRAPH_ZONE_HEIGHT } from '@/constants';
import { useWindowSize } from '@/composable/useWindowSize';

const GAP = 8;
const { removeFilter, appliedFilters } = useFilters()
const { height } = useWindowSize();
const bubbleRefs = ref<HTMLElement[]>([]);

const graphZone = computed(() => {
    const mid = height.value / 2;
    const halfGraphZone = GRAPH_ZONE_HEIGHT / 2

    return {
        min: mid - halfGraphZone,
        max: mid + halfGraphZone
    }
})

const checkBubblePositions = () => {
    console.log("appelle de checkbubbleposition")
    const firstBubbleEl = bubbleRefs.value[0]
    if (!firstBubbleEl) return;
    const firstBubble = firstBubbleEl.getBoundingClientRect();

    const bubbleHeight = firstBubble.height;
    const firstBubbleY = firstBubble.top;

    bubbleRefs.value.forEach((bubble, index) => {
        const currentY = firstBubbleY + (index * (bubbleHeight + GAP));
        const centerY = currentY + (bubbleHeight / 2);

        if (centerY > graphZone.value.min && centerY < graphZone.value.max) {
            console.log("in the zone")
            bubble.style.transform = 'translateX(90%)';
            bubble.style.transition = 'transform 0.3s ease';
        } else {
            bubble.style.transform = 'translateX(0)';
            console.log("not in the zone")
        }
    });
};

watch(appliedFilters, () => {
    nextTick(() => {
        checkBubblePositions();
    });
}, { deep: true })
</script>

<template>
    <div class="applied-filters-container">
        <TransitionGroup name="filter-bubble">
            <div v-for="filter in appliedFilters" :key="filter.id" class="filter-bubble-item" ref="bubbleRefs"
                @click="removeFilter(filter.id)">
                <div class="bubble-wrapper">
                    <div class="selector-bg"></div>
                    <div class="filter-content">
                        <p v-html="filter.label"></p>
                    </div>
                </div>
            </div>
        </TransitionGroup>
    </div>
</template>

<style scoped>
.applied-filters-container {
    display: flex;
    flex-direction: column-reverse;
    align-items: flex-end;
    gap: 8px;
    width: 300px;
    pointer-events: none;
}

.filter-bubble-item {
    width: 100%;
    pointer-events: auto;
    cursor: pointer;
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
    transform-origin: bottom center;
    transition: transform 0.2s ease;
}

.bubble-wrapper:hover {
    transform: scale(1.02);
}

.selector-bg {
    position: absolute;
    top: 0;
    left: -1px;
    right: -1px;
    bottom: 0;
    background: color-mix(in srgb, var(--primary-color), transparent 60%);
    border: 1px solid var(--primary-color);
    border-radius: 20px;
    pointer-events: none;
    z-index: 0;
}

.filter-content {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 45px;
    padding: 2px 16px;
}

.filter-content p {
    margin: 0;
    color: var(--text-color);
    font-size: 0.95rem;
    font-weight: 500;
    line-height: 1.2;
    text-align: center;
    width: 100%;
}

/* Transitions */
.filter-bubble-enter-active {
    animation: bubble-entrance 0.6s ease-out;
}

.filter-bubble-leave-active {
    animation: bubble-exit 0.3s ease-in forwards;
}

@keyframes bubble-entrance {
    0% {
        opacity: 0;
        transform: scale(0, 0);
    }

    40% {
        opacity: 1;
        transform: scale(0.8, 1.05);
    }

    70% {
        transform: scale(1.1, 0.9);
    }

    100% {
        transform: scale(1, 1)
    }
}

@keyframes bubble-exit {
    0% {
        opacity: 1;
        transform: scale(1, 1);
    }

    30% {
        transform: scale(1.05, 0.95);
    }

    100% {
        opacity: 0;
        transform: scale(0.3, 0);
    }
}
</style>
