<script setup>
    import { Sun, Moon } from 'lucide-vue-next';
    import { ref, onMounted } from 'vue';

    const isDark = ref(false)

    const toggleTheme = () => {
        isDark.value = !isDark.value
        const theme = isDark.value ? 'dark' : 'light'
        document.documentElement.setAttribute('data-theme', theme)
        localStorage.setItem('user-theme', theme)
    }

    onMounted(() => {
        const savedTheme = localStorage.getItem('user-theme') || 'light'
        isDark.value = savedTheme === 'dark'
        document.documentElement.setAttribute('data-theme', savedTheme)
    })
</script>

<template>
    <button @click="toggleTheme" class="theme-toggle" aria-label="Toggle Theme">
        <Transition name="slide" mode="out-in">
            <Sun v-if="isDark" :size="40" :stroke-width="1.5" :key="'sun'"/>
            <Moon v-else :size="40" :stroke-width="1.5" :key="'moon'"/>
        </Transition>
    </button>
</template>

<style scoped>
.theme-toggle {
    cursor: pointer;
    background: none;
    border: none;
    color: var(--primary-color);
    
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    margin: 0;
}

.slide-enter-active, 
.slide-leave-active {
  transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.4s ease;
}

.slide-leave-to {
  transform: translateX(100%);
  opacity: 0;
}

.slide-enter-from {
  transform: translateX(-100%);
  opacity: 0;
}
</style>