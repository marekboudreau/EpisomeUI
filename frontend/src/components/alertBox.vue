<script setup lang="ts">
const props = defineProps<{
    alertMessage: string;
}>();

const emit = defineEmits(['closeAlert']);
</script>

<template>
    <div class="overlay" @click="emit('closeAlert')">
        <div class="alert-container" @click.stop>
            <p class="alert">{{ props.alertMessage }}</p>
            <button @click="emit('closeAlert')" class="button">Ok</button>
        </div>
    </div>
</template>

<style scoped>
.overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.4);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    pointer-events: auto;
}

.alert-container {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    gap: 20px;

    width: 90%;
    max-width: 600px;
    min-height: 200px;

    background: color-mix(in srgb, var(--background-color), transparent 50%);
    backdrop-filter: blur(4px);
    border: 3px solid var(--primary-color);
    border-radius: 30px;
    padding: 20px;
}

.alert {
    font-size: 1.2rem;
}

.button {
    background-color: var(--green-color) !important;

    width: 30%;
    height: 70px;
    border-radius: 20px;

    cursor: pointer;
    transition: border-radius 0.2s cubic-bezier(0.68, -0.6, 0.32, 1.6);
    ;
}

.button:hover {
    border-radius: 40px;
}
</style>