<script setup lang="ts">
import { useFilters } from '@/composable/useFilters';
import { computed, nextTick, ref, watch } from 'vue';
import { GRAPH_ZONE_HEIGHT } from '@/constants';
import { useWindowSize } from '@/composable/useWindowSize';

const { removeFilter, appliedFilters } = useFilters()
const { height } = useWindowSize();
const bubbleRefs = ref<HTMLElement[]>([]);
const tuckedIds = ref<Set<string>>(new Set());

const getFilterPrefixParts = (label: string) => {
    const [prefix = ''] = label.split('|');
    const [remove = '', operator = '', value = ''] = prefix.trim().split(/\s+/);
    return { remove, operator, value };
}

const getFilterDescription = (label: string) => {
    return label.split('|').slice(1).join('|').trim();
}

const graphZone = computed(() => {
    const mid = height.value / 2;
    const halfGraphZone = GRAPH_ZONE_HEIGHT / 2

    return {
        min: mid - halfGraphZone,
        max: mid + halfGraphZone
    }
})

const checkBubblePositions = () => {
    const MARGIN = 20;
    const newTucked = new Set<string>();

    bubbleRefs.value.forEach((bubble, index) => {
        const rect = bubble.getBoundingClientRect();
        const filterId = appliedFilters.value[index]?.id;
        if (!filterId) return;

        if (rect.top < graphZone.value.max + MARGIN && rect.bottom > graphZone.value.min - MARGIN) {
            newTucked.add(filterId);
        }
    });

    tuckedIds.value = newTucked;
};

watch(appliedFilters, () => {
    nextTick(() => {
        setTimeout(checkBubblePositions, 650);
    });
}, { deep: true })

watch(height, () => {
    checkBubblePositions();
})
</script>

<template>
    <div class="applied-filters-container">
        <TransitionGroup name="filter-bubble">
            <div v-for="filter in appliedFilters" :key="filter.id" class="filter-bubble-item"
                :class="{ 'is-tucked': tuckedIds.has(filter.id) }" ref="bubbleRefs" @click="removeFilter(filter.id)">
                <div class="bubble-wrapper">
                    <div class="selector-bg"></div>
                    <div class="filter-content">
                        <p>
                            <span class="filter-prefix">
                                <span class="filter-remove">{{ getFilterPrefixParts(filter.label).remove }}</span>
                                <span>{{ getFilterPrefixParts(filter.label).operator }}</span>
                                <span class="filter-value">{{ getFilterPrefixParts(filter.label).value }}</span>
                                <span>|</span>
                            </span>
                            <span class="filter-description">{{ getFilterDescription(filter.label) }}</span>
                        </p>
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
    pointer-events: none; /* Let events pass to children */
}

.filter-bubble-item.is-tucked .bubble-wrapper {
    transform: translateX(90%);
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
    transform-origin: center right;
    scale: 1;
    transition: 
        transform 0.4s cubic-bezier(0.34, 1.3, 0.64, 1),
        scale 0.4s cubic-bezier(0.34, 2.0, 0.64, 1);
    
    pointer-events: auto;
    cursor: pointer;
}

/* Stable hit area extension to the right */
.bubble-wrapper::after {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    right: -300px; /* Invisible tail that covers the expansion path */
    z-index: -1;
}

.bubble-wrapper:hover {
    transform: translateX(0) !important;
    scale: 1.04 0.98;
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
    text-align: left;
    width: 100%;
    display: grid;
    grid-template-columns: max-content 1fr;
    column-gap: 4px;
    align-items: center;
}

.filter-prefix {
    display: grid;
    grid-template-columns: 14px 8px 4ch max-content;
    column-gap: 4px;
    align-items: center;
    white-space: nowrap;
}

.filter-remove {
    color: #ff4d4d;
    font-weight: 800;
}

.filter-value {
    text-align: right;
    font-variant-numeric: tabular-nums;
}

.filter-description {
    white-space: nowrap;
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
