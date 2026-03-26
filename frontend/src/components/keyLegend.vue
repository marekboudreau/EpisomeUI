<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
    isShiftPressed: boolean;
    isCtrlPressed: boolean
}>()

const areBothKeyPressed = computed(() => {
    return props.isCtrlPressed && props.isShiftPressed;
})
const textMarginLeft = computed(() => {
    return props.isCtrlPressed ? '0' : '-15px'
})
</script>

<template>
    <div class="zoom-helper">
        <div class="helper-content">
            <kbd class="btnPressIcon" :class="{'is-pressed': props.isCtrlPressed}">Ctrl</kbd> 
            <kbd class="btnPressIcon shift-key" :class="{'hidden-shift-key': !props.isCtrlPressed, 'is-pressed': props.isShiftPressed}">Shift</kbd> 
            <p class="text" :class="{'hidden-text': areBothKeyPressed}">{{ props.isCtrlPressed ? 'Zoom X 3' : 'Zoom' }}</p>
        </div>
    </div>
</template>

<style scoped>
.zoom-helper {
    position: fixed;   
    bottom: 24px;   
    left: 24px;    
    pointer-events: none;
}

.helper-content {
    display: flex;
    align-items: end;
    gap: 8px;
}

.btnPressIcon {    
    background-color: var(--green-color);
    color: white;
    border-radius: 6px;
    padding: 8px 16px;
    font-family: var(--main-font);
    font-size: 0.8rem;
    font-weight: 700;
    text-transform: uppercase;
    box-shadow: 0 4px 0 rgba(0, 0, 0, 0.3),inset 0 1px 1px rgba(255, 255, 255, 0.3);

    transition: transform 0.3s ease-out, box-shadow 0.1s ease-out
}

.hidden-shift-key {
    position: relative;
    z-index: 1;
    margin-left: -60px; 
    opacity: 0;
}
.shift-key{
    transition: margin-left 0.4s cubic-bezier(0.175, 0.85, 0.32, 1.275);
}

.is-pressed{
    box-shadow: 0 0 0 rgba(0, 0, 0, 0), inset 0 4px 10px rgba(0, 0, 0, 0.5);
    transform: translateY(2px);
    background-color: var(--scale-line-color);
}

.text{
    margin: 0; 
    opacity: 1;
    margin-left: v-bind(textMarginLeft);

    font-family: var(--main-font);
    font-size: 1.4rem;
    color: black;
    font-weight: 550;
    letter-spacing: -0.024em;

    transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)
}
.hidden-text{
    transform: translateY(100px);
}

</style>