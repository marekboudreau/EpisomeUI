<script setup lang="ts"></script>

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

/* 2. La nouvelle page arrive de la gauche (-100%) */
.slide-enter-from {
  transform: translateX(-100%);
}
.slide-leave-from {
  transform: translateX(0);
}

/* 3. L'ancienne page sort par la droite (100%) */
.slide-leave-to {
  transform: translateX(100%);
}
</style>
