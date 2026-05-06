<script setup lang="ts">
import 'primeicons/primeicons.css';

const props = defineProps<{
    isPreviousButton: boolean;
}>();
</script>

<template>
    <Button :icon="isPreviousButton ? 'pi pi-arrow-right' : 'pi pi-arrow-left'" class="button"></Button>
</template>

<style>
.button {
    height: 80px;
    width: 250px;

    cursor: pointer;

    border-radius: 30px;
    background-color: var(--primary-color);
}
</style>