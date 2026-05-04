<script setup lang="ts">
import { computed, ref } from 'vue';
import { useNavigation } from '@/composable/useNavigation';


const COPY_DONE_ICONE = 'pi-file-check'
const COPY_ICONE = 'pi-copy'

const props = withDefaults(defineProps<{
    label?: string;
    value: string;
    isComplement: boolean;
    isTranslationSection?: boolean;
    firstNucleoid?: number;
    lastNucleoid?: number;
}>(), {
    isTranslationSection: false,
    firstNucleoid: 0,
    lastNucleoid: 0
})


const isCopyhelperVisible = ref(false);
const copyHelperX = ref();
const copyHelperY = ref();

const copyHelperIcone = ref('pi-copy')
const { setHoveredRange, hoveredValueY } = useNavigation();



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

  if (props.isTranslationSection) {
    const range = document.caretRangeFromPoint(event.clientX, event.clientY);
    if (range && range.startContainer.nodeType === Node.TEXT_NODE) {
       updateHoveredPosition(range.startOffset);
    } else {
       hoveredPosition.value = null;
    }
  }
}

const removeCopyHelper = () => {
    isCopyhelperVisible.value = false;
    copyHelperIcone.value = COPY_ICONE;
    hoveredPosition.value = null;
    setHoveredRange(null);
}


const hoveredPosition = ref<number | null>(null);

const updateHoveredPosition = (index: number) => {
    if (!props.isTranslationSection) return;
    
    let pos: number;
    if (!props.isComplement) {
        pos = props.firstNucleoid + (index * 3);
        setHoveredRange({ start: pos, end: pos + 2 });
    } else {
        pos = props.lastNucleoid - (index * 3);
        setHoveredRange({ start: pos - 2, end: pos });
    }
    hoveredPosition.value = pos;
}



</script>

<template>
  <div 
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
      <div 
        v-if="isCopyhelperVisible"
        class="copy-helper-container"
        :style="{ top: copyHelperY, left: copyHelperX }"
      >
        <span :class="['pi', copyHelperIcone, 'copy-helper-icon']"/>
        <span v-if="hoveredPosition !== null" class="pos-label">
          Pos: {{ hoveredPosition }}
          <span v-if="hoveredValueY !== null"> | {{ hoveredValueY.toFixed(2) }}%</span>
        </span>

      </div>
    </Teleport>

  </div>
</template>


<style>
.depth{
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
  display: flex;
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

.copy-helper-container {
  position: fixed;
  pointer-events: none;
  z-index: 9999;
  transform: translate(20px, -10px);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.copy-helper-icon {
  font-size: 1.5rem;
  opacity: 1;
  transition: font-size 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.pos-label {
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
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