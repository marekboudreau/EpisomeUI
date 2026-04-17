<script setup lang="ts">
import { computed, ref } from 'vue';

const COPY_DONE_ICONE = 'pi-file-check'
const COPY_ICONE = 'pi-copy'

const props = withDefaults(defineProps<{
    label?: string;
    value: string;
    isComplement: boolean;
    isTranslationSection?: boolean;
}>(), {
    isTranslationSection: false
})

const isCopyhelperVisible = ref(false);
const copyHelperX = ref();
const copyHelperY = ref();

const copyHelperIcone = ref('pi-copy')

const depthColor = computed(() => {
  return props.isComplement ? 'var(--dark-red-color)' : 'var(--dark-blue-color)';
})
const translationValueWidth = computed(() => {
  return props.isComplement ? '85%' : '90%';
})

const copyToClipboard = async (text: string) : Promise<void> => {
    try{
        await navigator.clipboard.writeText(text);
    }catch(err){
        //rien
    }
    copyHelperIcone.value = COPY_DONE_ICONE
}

const showCopyHelper = (event: MouseEvent) => {
  copyHelperX.value = event.clientX + 'px'
  copyHelperY.value = event.clientY + 'px'
  isCopyhelperVisible.value = true
}
const removeCopyHelper = () => {
    isCopyhelperVisible.value = false;
    copyHelperIcone.value = COPY_ICONE;
}
</script>

<template>
  <span 
    class="depth" 
    :class="isTranslationSection ? 'translation-value' : 'gene-info-label'"
    @click="copyToClipboard(props.value)" 
    @mousemove="showCopyHelper" 
    @mouseleave="removeCopyHelper()"
    @wheel="isTranslationSection && !$event.ctrlKey ? $event.stopPropagation() : null"
  >
    <template v-if="!isTranslationSection">
      <span>{{ props.label }}: </span>
      <span class="gene-info-label-value">{{ props.value }}</span>
    </template>
    
    <template v-else>
      {{ props.value }}
    </template>

    <Teleport to="body">
      <span :class="['pi', copyHelperIcone, 'copy-helper', isCopyhelperVisible ? 'copy-helper' : 'copy-helper-invisible']"/>
    </Teleport>
  </span>
</template>

<style>
.depth{
  display: flex;
  background-color: v-bind(depthColor);
  box-shadow: inset 1px 1px 3px rgba(0, 0, 0, 0.15);
  border-radius: 6px;
  transform: scale(1);
  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease;
}
.depth:hover{
  box-shadow: 2px 2px 5px rgba(0, 0, 0, 0.3); 
  border-radius: 6px;
  transform: scale(1.04);
}
.depth:active {
  transform: scale(1);
  box-shadow: inset 1px 1px 3px rgba(0, 0, 0, 0.15);
  transition: transform 0.1s;
}
.gene-info-label {
  box-sizing: border-box;
  padding: 5px 10px;

  justify-content: space-between;
  width: 100%;
  gap: 20px;
  
  color: white;
}
.gene-info-label-value{
  flex-grow: 1;
  text-align: right;
  min-width: 0;
  overflow-wrap: break-word;

  color: var(--gene-info-color);
  height: 100%;
}

.copy-helper {
  position: fixed;
  pointer-events: none;
  z-index: 9999;
  top: v-bind(copyHelperY);
  left: v-bind(copyHelperX);
  transform: translate(20px);

  font-size: 1.5rem;
  opacity: 1;

  transition: font-size 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)
}
.copy-helper-invisible {
  position: fixed;
  pointer-events: none;
  z-index: 9999;
  top: v-bind(copyHelperY);
  left: v-bind(copyHelperX);
  transform: translate(20px);

  font-size: 0rem;
  opacity: 0;
}

/*Pour la partie translation*/
.translation-value {
  display: block;
  width: v-bind(translationValueWidth);
  padding: 8px;
  
  height: auto;
  align-self: stretch;
  min-height: 0;

  overflow-y: auto;
  word-break: break-all;
  white-space: normal;
  overscroll-behavior: contain;

  color: var(--gene-info-color);
}

.pi-file-check {
  animation: icon-pop 0.7s cubic-bezier(0.34, 1.56, 0.64, 1);
  color: var(--green-color);

}

/*ANIMATIONS*/
@keyframes icon-pop {
  0% { transform: translate(20px) scale(1); }
  50% { transform: translate(20px) scale(1.4); }
  70% {transform: translate(20px) scale(0.9);}
  100% { transform: translate(20px) scale(1); }
}
</style>