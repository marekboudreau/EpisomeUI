<script setup>
    import { Sun, Moon } from 'lucide-vue-next';
    import { ref, onMounted } from 'vue';

    const isDark = ref(false)
    const isHidden = ref(false);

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

    defineExpose({
        hideToggle: () => {isHidden.value = true}
    });
</script>

<template>
    <div class="hit-zone" @mouseenter="isHidden=false" @mouseleave="isHidden=true"> 
        <button @click="toggleTheme" class="theme-toggle" aria-label="Toggle Theme" :class="{'hidden' : isHidden}">
            <Transition name="slide" mode="out-in">
                <Sun v-if="isDark" :size="40" :stroke-width="1.5" :key="'sun'"/>
                <Moon v-else :size="40" :stroke-width="1.5" :key="'moon'"/>
            </Transition>
        </button>
    </div>
</template>

<style scoped>
.hit-zone {
    position: fixed;

    padding-left: 60px;
    padding-bottom: 100px;

    cursor: pointer;

    content-visibility: auto;
}

.theme-toggle {
    cursor: pointer;
    background: none;
    border: none;
    color: var(--primary-color) !important;
    
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    margin: 0;

    will-change: transform;
    transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), visibility 0.5s;
}
.theme-toggle.hidden{
    transform: translateX(80px);
    pointer-events: none;
    visibility: hidden;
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