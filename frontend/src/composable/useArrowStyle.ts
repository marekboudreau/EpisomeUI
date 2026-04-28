import { computed, ref } from "vue";
import { useArrowMorph } from "./useArrowMorph";
import type { Gene } from "@/types/geneType";

interface ArrowStyleProps {
    gene: Gene;
    rangeMin: number;
    rangeMax: number;
}

import { width as windowWidth } from "./useWindowSize";

const MARGIN = 40;

export function useArrowStyle(props: ArrowStyleProps){
    const {height, tipSize} = useArrowMorph();

    const width = computed(() => {
        const range = props.rangeMax - props.rangeMin;
        if (range === 0) return "0%";
        
        const drawingWidth = windowWidth.value - (MARGIN * 2);
        const arrowWidthInPixels = ((props.gene.lastNucleoid - props.gene.firstNucleoid) / range) * drawingWidth;
        
        return (arrowWidthInPixels / windowWidth.value) * 100 + "%";
    })

    const isZoomedOut = computed(() => {
        const range = props.rangeMax - props.rangeMin;
        if (range === 0) return false;
        
        const drawingWidth = windowWidth.value - (MARGIN * 2);
        const arrowWidthInPixels = ((props.gene.lastNucleoid - props.gene.firstNucleoid) / range) * drawingWidth;
        
        return arrowWidthInPixels < 3;
    })

    const arrowPath = computed(() => {
        const tipBase = 100 - tipSize.value;
        return `M 0,8 L ${tipBase},8 L 100,15 L ${tipBase},22 L 0,22 Z`;
    });
    const complementArrowPath = computed(() => {
        const tipBase = tipSize.value;
        return `M 100,8 L ${tipBase},8 L 0,15 L ${tipBase},22 L 100,22 Z`;
    });

    return {
        height,
        tipSize,
        width,
        isZoomedOut,
        arrowPath,
        complementArrowPath,
    }
}