<script setup lang="ts">
import type { Gene } from '@/types/geneType';
import { useArrowStyle } from '@/composable/useArrowStyle';
import { getArrowPose } from '@/utils/coordinateMapper';

const props = defineProps<{
    genes: Gene[];
    min: number;
    max: number;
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

const handleLayerClick = (event: MouseEvent) => {
    const target = event.target as SVGElement;
    const id = target.getAttribute('data-id');
    const gene = props.genes.find(gene => gene.id.toString() === id);
    emit('select', gene);
};
</script>

<template>
    <svg class="gene-layer-svg" viewBox="0 0 100 30" preserveAspectRatio="none" @click="handleLayerClick">
        <path v-for="gene in genes" :key="gene.id" class="gene-path"
            :d="gene.isComplement ? complementArrowPath : arrowPath"
            :fill="gene.isComplement ? 'var(--red-arrow-color)' : 'var(--blue-arrow-color)'"
            :transform="`translate(${getX(gene.firstNucleoid)}, ${gene.isComplement ? 31.5 : -31.5}) scale(${getWidth(gene) / 100}, 1)`"
            :data-id="gene.id" />
    </svg>
</template>

<style scoped>
.gene-layer-svg {
    width: 100%;
    height: 100px;

    overflow: visible;
    cursor: pointer;
}

.gene-path {
    pointer-events: auto;
}

.gene-path-optimized:hover {
    filter: brightness(1.2);
}
</style>