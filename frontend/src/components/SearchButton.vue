<script setup lang="ts">
import 'primeicons/primeicons.css'
import { ref, watch, onMounted, onUnmounted } from 'vue';
import { useSearchTool } from '@/composable/useSearchTool';
import SearchBarSuggestion from './SearchBarSuggestion.vue';
import AppliedFilters from './AppliedFilters.vue';
import DownloadFilterResultButton from './DownloadFilterResultButton.vue';
import { useTabFilters } from '@/composable/useTabFilters';

const isSearchBarVisible = ref(false);
const searchQuery = ref('');
const searchInputRef = ref<HTMLInputElement | null>(null);

const { hasActiveFilters } = useTabFilters();
const { suggestions } = useSearchTool(searchQuery);

const toggleSearch = () => {
    isSearchBarVisible.value = !isSearchBarVisible.value;
    if (isSearchBarVisible.value) {
        setTimeout(() => searchInputRef.value?.focus(), 100);
    } else {
        searchInputRef.value?.blur();
        searchQuery.value = '';
    }
}

const handleKeyDown = (e: KeyboardEvent) => {
    const isCmdF = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f';

    if (isCmdF) {
        e.preventDefault();
        if (isSearchBarVisible.value && document.activeElement === searchInputRef.value) {
            toggleSearch();
        } else {
            isSearchBarVisible.value ? searchInputRef.value?.focus() : toggleSearch();
        }
    } else if (e.key === 'Escape' && isSearchBarVisible.value) {
        toggleSearch();
    }
};

const handleValidateChoice = () => {
    isSearchBarVisible.value = false;
    searchQuery.value = ''
}

onMounted(() => window.addEventListener('keydown', handleKeyDown));
onUnmounted(() => window.removeEventListener('keydown', handleKeyDown));

</script>

<template>
    <div class="search-wrapper">
        <TransitionGroup name="bubble" tag="div" class="stack-zone">
            <AppliedFilters key="applied" />
            <SearchBarSuggestion v-if="suggestions.length > 0" key="suggestions" :options="suggestions"
                @close="handleValidateChoice" />
        </TransitionGroup>
        <div class="bottom-controls">
            <Transition name="slide-up" appear>
                <div v-show="hasActiveFilters" class="download-button-container">
                    <DownloadFilterResultButton />
                </div>
            </Transition>
            <div class="search-container" :class="{ 'visible': isSearchBarVisible }">
                <input ref="searchInputRef" type="text" class="search-input" placeholder="Search..."
                    v-model="searchQuery" />
                <button class="button" @click="toggleSearch">
                    <span class="pi pi-search"></span>
                </button>
            </div>
        </div>
    </div>
</template>

<style scoped>
.search-wrapper {
    position: fixed;
    bottom: 24px;
    right: 24px;
    z-index: 1000;
    pointer-events: none;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 12px;
}

.stack-zone {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 12px;
    width: 300px;
    position: relative;
}

.bubble-move,
.bubble-leave-active {
    transition: all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.bubble-leave-active {
    position: absolute;
}

.slide-up-enter-active,
.slide-up-leave-active {
    transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.slide-up-enter-from,
.slide-up-leave-to {
    opacity: 0;
    transform: translateY(40px);
}

.bottom-controls {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 12px;
    pointer-events: none;
}

.bottom-controls > * {
    pointer-events: auto;
}

.search-container {
    display: flex;
    align-items: center;
    position: relative;

    height: 60px;
    width: 60px;

    border-radius: 30px;
    background: white;

    pointer-events: auto;

    overflow: hidden;
    transition: width 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.button {
    position: absolute;
    right: 0;
    z-index: 1;

    width: 60px;
    height: 60px;
    border-radius: 50%;

    border: none;
    outline: none;
    cursor: pointer;
    flex-shrink: 0;

    pointer-events: auto;

    background: linear-gradient(145deg, var(--primary-color), #4a86e8);
    display: flex;
    align-items: center;
    justify-content: center;
}

.search-container:hover {
    width: 100px;
}

.search-container.visible {
    width: 325px;
}

.search-input {
    flex-grow: 1;
    border: none;
    outline: none;

    padding: 0 20px;
    font-size: 1rem;
    background: transparent;

    pointer-events: auto;
}

.button .pi {
    font-size: 1.2rem;
    font-weight: bold;
    color: #ffffff;
}
</style>