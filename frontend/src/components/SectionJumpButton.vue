<script setup lang="ts">
import 'primeicons/primeicons.css';
import Button from 'primevue/button';
import { useTabStore } from '@/stores/tabStore';
import { useNavigation } from '@/composable/useNavigation';
import { useSectionJump } from '@/composable/useSectionJump';

const { jumpForward, jumpBackward } = useSectionJump();

const props = defineProps<{
    isPreviousButton: boolean;
}>();

</script>

<template>
    <Button class="button" @click="isPreviousButton ? jumpBackward() : jumpForward()">
        <template #icon>
            <span :class="isPreviousButton ? 'pi pi-arrow-left' : 'pi pi-arrow-right'" class="custom-icon"></span>
        </template>
    </Button>
</template>

<style scoped>
.button {
    height: 50px;
    width: 150px;

    cursor: pointer;
    border-radius: 18px;
    border: 0;

    background-color: color-mix(in srgb, var(--primary-color), transparent 50%);
    backdrop-filter: blur(4px);

    color: white;
    font-size: 2rem;
    display: flex;
    align-items: center;
    justify-content: center;
}

.custom-icon {
    display: inline-block;
    transition: transform 0.3s ease;
}

.button:hover .custom-icon {
    transform: translateX(v-bind("isPreviousButton ? '-10px' : '10px'"));
}

.button:active .custom-icon {
    transform: translateX(v-bind("isPreviousButton ? '12px' : '-2px'"));
}
</style>