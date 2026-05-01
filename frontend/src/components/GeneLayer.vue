<script setup lang="ts">
import { computed } from 'vue';
import type { Gene } from '@/types/geneType';
import { useArrowStyle } from '@/composable/useArrowStyle';
import { getArrowPose } from '@/utils/coordinateMapper';

const props = defineProps<{
    genes: Gene[];
    min: number;
    max: number;
    selectedGeneIds?: number[];
}>();

const emit = defineEmits(['select']);

const { arrowPath, complementArrowPath } = useArrowStyle({
    gene: {} as Gene,
    rangeMin: props.min,
    rangeMax: props.max
});

const getX = (nucleoid: number) => {
    return getArrowPose(nucleoid, props.min, props.max);
};

const getWidth = (gene: Gene) => {
    return getArrowPose(gene.lastNucleoid, props.min, props.max) - getArrowPose(gene.firstNucleoid, props.min, props.max);
};

const filteredGenes = computed(() => {
    if (!props.selectedGeneIds || props.selectedGeneIds.length === 0) return props.genes;
    return props.genes.filter(gene => !props.selectedGeneIds!.includes(gene.id));
});

const handleLayerHover = (event: MouseEvent) => {
    const target = event.target as SVGElement;
    const id = target.getAttribute('data-id');
    const gene = props.genes.find(gene => gene.id.toString() === id);
    if (gene) emit('select', gene);
};
</script>

<template>
    <svg class="gene-layer-svg" viewBox="0 0 100 100" preserveAspectRatio="none" @mouseover="handleLayerHover">
        <path v-for="gene in filteredGenes" :key="gene.id" class="gene-path"
            :d="gene.isComplement ? complementArrowPath : arrowPath"
            :fill="gene.isComplement ? 'var(--red-arrow-color)' : 'var(--blue-arrow-color)'"
            :stroke="gene.isComplement ? 'var(--red-arrow-color)' : 'var(--blue-arrow-color)'"
            stroke-width="4"
            stroke-linejoin="round"
            stroke-linecap="round"
            :transform="`translate(${getX(gene.firstNucleoid)}, ${50 + (gene.isComplement ? 105 : -105)}) scale(${getWidth(gene) / 100}, 2.142) translate(0, -15)`"
            :data-id="gene.id" />
    </svg>
</template>

<style scoped>
.gene-layer-svg {
    width: 100%;
    height: 100px;
    pointer-events: none;

    overflow: visible;
}

.gene-path {
    pointer-events: auto;
    cursor: pointer;
}

.gene-path-optimized:hover {
    filter: brightness(1.2);
}
</style>