import { ref, onMounted, onUnmounted, watch } from 'vue';
import { INITIAL_GENE_RANGE } from '../constants';
import { LampWallDown } from 'lucide-vue-next';
import { useArrowStyle } from './useArrowStyle';
import type { Gene } from '@/types/geneType';
import { useArrowMorph } from './useArrowMorph';
import type { Position } from '@/types/positionType';
import { useTabStore } from '@/stores/tabStore';

const FOCUS_PADDING_MULTIPLIER = 0.15;
const ZOOM_ANIMATION_FRAMES_NUMBER = 40
const ZOOM_VALUE_REDUCER = 0.0005

const TOTAL_GENOME_LENGTH = ref(0);

const zoom = ref(INITIAL_GENE_RANGE);
const min = ref(0);
const max = ref(INITIAL_GENE_RANGE);

const isCtrlPressed = ref(false);
const isShiftPressed = ref(false)

const isDragging = ref(false);
const friction = 0.95;
const velocity = ref(0);
const rafId = ref(0);
const lastMouseX = ref(0);
const lastMouseY = ref(0);
const MAX_VELOCITY_PERCENT = 0.08;

const isFocusing = ref(false)
const isAnyGeneSelected = ref(false)
const selectedGene = ref<Gene | null>()
const isSwitchingTab = ref(false);
const hoveredRange = ref<{ start: number, end: number } | null>(null);
const hoveredValueY = ref<number | null>(null);

let globalMorphToNormal: () => void = () => { };

let isSetup = false;
let lastPoseBeforeFocus: Position = { min: 0, max: INITIAL_GENE_RANGE, zoom: INITIAL_GENE_RANGE };
let lastGeneUpdateAt = 0;
const GENE_UPDATE_MS = 200;

watch([min, max], ([newMin], [oldMin]) => {
    if (isFocusing.value || isSwitchingTab.value || !selectedGene.value || oldMin === undefined) return;

    if (Math.abs(newMin - oldMin) > 5) {
        isAnyGeneSelected.value = false;
        selectedGene.value = null;
        globalMorphToNormal();
    }
});

export function useNavigation() {
    const { updateGenesFromActiveTab } = useTabStore();
    const { morphToNormal, morphToFocus } = useArrowMorph();
    globalMorphToNormal = morphToNormal;

    const requestGeneUpdate = (isFocused: boolean, force = false) => {
        if (!force && isDragging.value) return;

        const now = Date.now();
        if (!force && now - lastGeneUpdateAt < GENE_UPDATE_MS) return;

        lastGeneUpdateAt = now;
        updateGenesFromActiveTab(min.value, max.value, isFocused);
    };

    const setTotalGenomeLength = (totalGenomeLength: number) => {
        const previousLength = TOTAL_GENOME_LENGTH.value;
        TOTAL_GENOME_LENGTH.value = totalGenomeLength;

        if (isSwitchingTab.value) return
        if (TOTAL_GENOME_LENGTH.value === 0 || previousLength !== totalGenomeLength) {
            min.value = 0;
            zoom.value = INITIAL_GENE_RANGE;
            max.value = INITIAL_GENE_RANGE;

            velocity.value = 0;
            cancelAnimationFrame(rafId.value);
        }
    }

    const applyLimits = () => {
        if (TOTAL_GENOME_LENGTH.value > 0) {
            if (zoom.value > TOTAL_GENOME_LENGTH.value) {
                zoom.value = TOTAL_GENOME_LENGTH.value;
            }

            if ((min.value + zoom.value) > TOTAL_GENOME_LENGTH.value) {
                min.value = TOTAL_GENOME_LENGTH.value - zoom.value;
            }
        }
        if (min.value < 0) {
            min.value = 0;
        }
        max.value = min.value + zoom.value;
    };

    const handleKey = (event: KeyboardEvent) => {
        isCtrlPressed.value = event.ctrlKey;
        isShiftPressed.value = event.shiftKey;
    };
    const handleHorizontalScroll = (event: WheelEvent) => {
        if (isCtrlPressed.value) {
            //zoom
            const screenZone = (event.currentTarget as HTMLElement).getBoundingClientRect();
            const mousePercent = (event.clientX - screenZone.left) / screenZone.width
            const mousePose = min.value + (mousePercent * (max.value - min.value));

            let zoomScale = event.deltaY * 6
            if (isShiftPressed.value) zoomScale *= 3

            zoom.value = Math.max(100, zoom.value + zoomScale);
            min.value = mousePose - (zoom.value * mousePercent);;
            max.value = min.value + zoom.value;
        }
        else if (!isAnyGeneSelected.value) {
            //scroll gauche/droite
            event.preventDefault();

            const newMin = Math.max(0, min.value + (event.deltaX + event.deltaY) * zoom.value * ZOOM_VALUE_REDUCER);
            const newMax = newMin + zoom.value

            if (newMax <= TOTAL_GENOME_LENGTH.value) {
                min.value = newMin;
                max.value = newMin + zoom.value;
            }
        }
        applyLimits();
        requestGeneUpdate(isAnyGeneSelected.value, true);

    };

    //drag pour scroller
    const applyInertia = () => {
        if (Math.abs(velocity.value) < 0.5 || isFocusing.value) {
            velocity.value = 0;
            requestGeneUpdate(isAnyGeneSelected.value, true);
            return;
        }

        min.value = min.value + velocity.value;
        max.value = min.value + zoom.value;

        applyLimits();
        requestGeneUpdate(isAnyGeneSelected.value);


        velocity.value *= friction;
        rafId.value = requestAnimationFrame(applyInertia);
    };
    const handleMousedown = (e: MouseEvent) => {
        cancelAnimationFrame(rafId.value);
        velocity.value = 0;

        isDragging.value = true;
        lastMouseX.value = e.clientX;
        lastMouseY.value = e.clientY;
    };
    const handleDrag = (e: MouseEvent) => {
        if (!isDragging.value) return;
        if (isAnyGeneSelected.value) return

        const deltaX = e.clientX - lastMouseX.value;
        const deltaY = e.clientY - lastMouseY.value;
        lastMouseX.value = e.clientX;
        lastMouseY.value = e.clientY;

        if (isCtrlPressed.value) {
            velocity.value = 0;

            const screenZone = (e.currentTarget as HTMLElement).getBoundingClientRect();
            const mousePercent = (e.clientX - screenZone.left) / screenZone.width
            const mousePose = min.value + (mousePercent * (max.value - min.value));

            let zoomScale = (-deltaX + deltaY) * 12 * (zoom.value / INITIAL_GENE_RANGE)
            if (isShiftPressed.value) zoomScale *= 3

            zoom.value = Math.max(100, zoom.value + zoomScale);
            min.value = mousePose - (zoom.value * mousePercent);
            max.value = min.value + zoom.value;

            applyLimits()
            return;
        }

        const container = e.currentTarget as HTMLElement;
        const screenWidth = container.clientWidth;
        if (screenWidth === 0) return;

        const nucleotidesPerPixel = (max.value - min.value) / screenWidth;
        const deltaNucleotides = -deltaX * nucleotidesPerPixel;

        const maxV = zoom.value * MAX_VELOCITY_PERCENT;
        const clampedDelta = Math.max(-maxV, Math.min(maxV, deltaNucleotides));

        min.value = min.value + clampedDelta;
        max.value = min.value + zoom.value;

        applyLimits()

        velocity.value = (velocity.value * 0.8) + (clampedDelta * 0.2);
    };
    const handleMouseup = () => {
        isDragging.value = false;
        requestGeneUpdate(isAnyGeneSelected.value, true);
        applyInertia();
    };

    const focus = (firstCoordinate: number, lastCoordinate: number, gene: Gene) => {
        lastPoseBeforeFocus = { min: min.value, max: max.value, zoom: zoom.value };

        isFocusing.value = true;
        isAnyGeneSelected.value = true;
        selectedGene.value = gene;

        const length = lastCoordinate - firstCoordinate;
        const padding = length * FOCUS_PADDING_MULTIPLIER;

        min.value = firstCoordinate - padding;
        max.value = lastCoordinate + padding;
        zoom.value = max.value - min.value;

        morphToFocus();

        setTimeout(() => {
            isFocusing.value = false;
        }, 500);
    }

    const stopFocusing = (resetPose: boolean) => {
        isFocusing.value = true;
        cancelAnimationFrame(rafId.value);
        isAnyGeneSelected.value = false;
        morphToNormal()
        selectedGene.value = null

        if (resetPose) {
            max.value = lastPoseBeforeFocus.max
            min.value = lastPoseBeforeFocus.min
            zoom.value = lastPoseBeforeFocus.zoom
        }

        setTimeout(() => {
            isFocusing.value = false;
        }, 500);
    }

    const goToPose = (pose: number) => {
        const halfZoom = zoom.value / 2;

        min.value = pose - halfZoom;
        max.value = pose + halfZoom;
        applyLimits();
        requestGeneUpdate(isAnyGeneSelected.value, true);

    }

    const stopPhysic = () => {
        velocity.value = 0;
        if (rafId.value) {
            cancelAnimationFrame(rafId.value);
            rafId.value = 0;
        }
    }

    const getVelocity = () => {
        return velocity.value
    }

    const getTotalGenomeLength = () => {
        return TOTAL_GENOME_LENGTH;
    }

    onMounted(() => {
        if (!isSetup) {
            window.addEventListener('keydown', handleKey);
            window.addEventListener('keyup', handleKey);
            isSetup = true
        }
    });

    return {
        min,
        max,
        zoom,
        isCtrlPressed,
        isDragging,
        isShiftPressed,
        isFocusing,
        isAnyGeneSelected,
        selectedGene,
        isSwitchingTab,
        setTotalGenomeLength,
        getTotalGenomeLength,
        handleHorizontalScroll,
        handleMousedown,
        handleDrag,
        handleMouseup,
        focus,
        stopFocusing,
        getVelocity,
        stopPhysic,
        goToPose,
        hoveredRange,
        hoveredValueY,
        setHoveredRange: (range: { start: number, end: number } | null) => {
            hoveredRange.value = range;
        },
        setHoveredValueY: (val: number | null) => {
            hoveredValueY.value = val;
        },
    };
}

