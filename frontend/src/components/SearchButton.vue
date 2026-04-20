<script setup lang="ts">
import 'primeicons/primeicons.css'
import { ref } from 'vue';

const isSearchBarVisible = ref(false);
</script>

<template>
    <div class="search-container" :class="{'visible' : isSearchBarVisible}">
        <input type="text" class="search-input" placeholder="Search..." />
        <button class="button" @click="isSearchBarVisible = !isSearchBarVisible">
            <span class="pi pi-search"></span>
        </button>
    </div>
</template>

<style>
.search-container {
  display: flex;
  align-items: center;
  position: relative;

  height: 60px;
  width: 60px;
  
  border-radius: 30px; 
  background: white;

  pointer-events: none;
  
  overflow: hidden;
  transition: width 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.button{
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
}

.search-container:hover {
    width: 100px;
}
.search-container.visible{
    width: 300px;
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