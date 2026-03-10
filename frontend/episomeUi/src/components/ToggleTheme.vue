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
    <button @click="toggleTheme" class="theme-toggle">
        <Transition name="slide" mode="in-out">
            <Sun v-if="isDark" :size="40" :stroke-width="1.5" :key="'sun'"/>
            <Moon v-else :size="40" :stroke-width="1.5" :key="'moon'"/>
        </Transition>
    </button>
</template>

<style>
.theme-toggle {
    cursor: pointer;
    background: none;
    border: none;
    color: var(--primary-color);

    width: auto;
    height: auto;
}

.slide-enter-active, .slide-leave-active {
  transition: all 0.4s ease;
}

.slide-enter-from, .slide-leave-to {
  transform: translateX(40px);
  opacity: 0;
}
</style>