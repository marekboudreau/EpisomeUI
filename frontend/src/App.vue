<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { geneReaderService } from './services/geneReaderService';
import router from './router';
import { INITIAL_GENE_RANGE } from '@/constants'; // Ajuste le chemin selon ton projet
import { useTabs } from './composable/useTabs';
import { useNavigation } from './composable/useNavigation';
import { useTabStore } from './stores/tabStore';
import ToggleTheme from './components/ToggleTheme.vue';

const {addTab} = useTabs()
const {activeTab} = useTabStore()
const { setTotalGenomeLength } = useNavigation();
const themeToggleRef = ref<InstanceType<typeof ToggleTheme> | null>(null);

window.electronAPI.onSelectedFile((filePath: string) => {
    if (!filePath) return;
    themeToggleRef.value?.hideToggle();
    addTab(filePath);
    if (router.currentRoute.value.path !== "/result") {
        router.push("/result");
    }
});

onMounted(() => {
  geneReaderService.initGlobal(activeTab, setTotalGenomeLength);
});

onUnmounted(() => {
  // Optionnel : nettoyer l'écouteur si nécessaire selon ton preload.js
});
</script>

<template>
  <div id="app">
    <ToggleTheme class="toggleTheme" ref="themeToggleRef"/>

    <router-view v-slot="{Component}">
      <transition name="slide">
        <component :is="Component" :key="$route.path"/>
      </transition>
    </router-view>
  </div>
</template>

<style>

body {
  margin: 0;
  height: 100vh;
  background-color: var(--background-color);
  overflow: hidden; 
}

body, #app, button, input, span {
    font-family: var(--main-font);
}

#app {
  position: relative;
  width: 100vw;    
  height: 100vh;     
  overflow: hidden;   
}

.slide-enter-active,
.slide-leave-active {
  transition: transform 0.5s ease;
  position: absolute;
  width: 100%;
}

p{
  color: var(--text-color);
} 

.toggleTheme{
  position: absolute;
  top: 35px;
  right: 5px;
  z-index: 100;

  width: min-content; 
  height: min-content;
}

.slide-enter-from {
  transform: translateX(-100%);
}
.slide-leave-from {
  transform: translateX(0);
}

.slide-leave-to {
  transform: translateX(100%);
}
</style>
