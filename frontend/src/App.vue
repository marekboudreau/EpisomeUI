<script setup lang="ts">
import router from './router';
import { useTabs } from './composable/useTabs';

const {addTab} = useTabs()

window.electronAPI.onSelectedFile((filePath: string) => {
    if (!filePath) return;
    addTab(filePath);
    if (router.currentRoute.value.path !== "/result") {
        router.push("/result");
    }
});
</script>

<template>
  <div id="app">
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
