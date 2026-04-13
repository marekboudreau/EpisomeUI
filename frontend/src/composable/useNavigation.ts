import { ref, onMounted, onUnmounted, watch } from 'vue';
import { INITIAL_GENE_RANGE } from '../constants';
import { LampWallDown } from 'lucide-vue-next';
import { useArrowStyle } from './useArrowStyle';
import type { Gene } from '@/types/geneType';
import { useArrowMorph } from './useArrowMorph';
import type { Position } from '@/types/positionType';
import { useTabStore } from '@/stores/tabStore';

const FOCUS_PADDING_MULTIPLIER = 0.12;
const ZOOM_ANIMATION_FRAMES_NUMBER = 40

const TOTAL_GENOME_LENGTH = ref(0);

const zoom = ref(INITIAL_GENE_RANGE);
const min = ref(0);
const max = ref(INITIAL_GENE_RANGE);

const isCtrlPressed = ref(false);
const isShiftPressed = ref(false)

const isDragging = ref(false);
const mousedownPose = ref(0);
const minOnMousedown = ref(0);
const friction = 0.985;
const velocity = ref(0);
const rafId = ref(0);

const isFocusing = ref(false)
const isAnyGeneSelected = ref(false)
const selectedGene = ref<Gene | null>()
const isSwitchingTab = ref(false);

const { updateGenesFromActiveTab } = useTabStore();

let globalMorphToNormal: () => void = () => {};

let isSetup = false;
let lastPoseBeforeFocus : Position = {min: 0, max: INITIAL_GENE_RANGE, zoom: INITIAL_GENE_RANGE};

watch([min, max], ([newMin], [oldMin]) => {
    if (isFocusing.value || isSwitchingTab.value ||!selectedGene.value || oldMin === undefined) return;

    if (Math.abs(newMin - oldMin) > 5) {
        isAnyGeneSelected.value = false;
        selectedGene.value = null;
        globalMorphToNormal();
    }
});

export function useNavigation(){
    const {morphToNormal, morphToFocus} = useArrowMorph();
    globalMorphToNormal = morphToNormal;

    const setTotalGenomeLength = (totalGenomeLength: number) => {
        const previousLength = TOTAL_GENOME_LENGTH.value;
        TOTAL_GENOME_LENGTH.value = totalGenomeLength;

        if(isSwitchingTab.value) return
        if(TOTAL_GENOME_LENGTH.value === 0 || previousLength !== totalGenomeLength){
            min.value = 0;
            zoom.value = INITIAL_GENE_RANGE;
            max.value = INITIAL_GENE_RANGE;

            velocity.value = 0;
            cancelAnimationFrame(rafId.value);
        }
    }

    const applyLimits = () => {
        if(TOTAL_GENOME_LENGTH.value > 0){
            if(zoom.value > TOTAL_GENOME_LENGTH.value) {
                zoom.value = TOTAL_GENOME_LENGTH.value;
            }

            if((min.value + zoom.value) > TOTAL_GENOME_LENGTH.value) {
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
        if(isCtrlPressed.value){
            //zoom
            const screenZone = (event.currentTarget as HTMLElement).getBoundingClientRect();
            const mousePercent = (event.clientX - screenZone.left) / screenZone.width
            const mousePose = min.value + (mousePercent * (max.value - min.value));

            let zoomScale = event.deltaY * 6
            if(isShiftPressed.value) zoomScale *= 3

            zoom.value = Math.max(100, zoom.value + zoomScale);
            min.value = mousePose - (zoom.value * mousePercent);;
            max.value = min.value + zoom.value;
        }
        else{
            //scroll gauche/droite
            event.preventDefault();

            const newMin = Math.max(0, min.value + (event.deltaX + event.deltaY) * 3);
            const newMax = newMin + zoom.value

            if(newMax <= TOTAL_GENOME_LENGTH.value){
                min.value = newMin;
                max.value = newMin + zoom.value;
            }
        }
        applyLimits();
        updateGenesFromActiveTab(min.value, max.value);
    };

    //drag pour scroller
    const applyInertia = () => {
        if (Math.abs(velocity.value) < 0.1 || isFocusing.value) return;

        min.value = min.value + velocity.value;
        max.value = min.value + zoom.value;

        applyLimits();
        updateGenesFromActiveTab(min.value, max.value);

        velocity.value *= friction;
        rafId.value = requestAnimationFrame(applyInertia);
    };
    const handleMousedown = (e: MouseEvent) => {
        if (isCtrlPressed.value) return;
        
        cancelAnimationFrame(rafId.value);
        velocity.value = 0;

        isDragging.value = true;
        mousedownPose.value = e.clientX;
        minOnMousedown.value = min.value;
    };
    const handleDrag = (e: MouseEvent) => {
        if (!isDragging.value) return;

        const oldMin = min.value;
        const move = e.clientX - mousedownPose.value;
        
        const screenWidth = window.innerWidth;
        const nucleotidesPerPixel = (max.value - min.value) / screenWidth;
        const deltaNucleotides = move * nucleotidesPerPixel;

        min.value = minOnMousedown.value - (move * nucleotidesPerPixel);
        max.value = min.value + zoom.value;

        applyLimits()
        updateGenesFromActiveTab(min.value, max.value);

        const instantVelocity = min.value - oldMin;
        velocity.value = (velocity.value * 0.2) + (instantVelocity * 0.8);
    };
    const handleMouseup = () => {
        isDragging.value = false;
        applyInertia();
    };

    const focus = (firstCoordinate: number, lastCoordinate: number, gene: Gene) => {
        lastPoseBeforeFocus = {min: min.value, max: max.value, zoom: zoom.value}

        isFocusing.value = true;
        isAnyGeneSelected.value = true
        selectedGene.value = gene

        const length = lastCoordinate - firstCoordinate
        const padding = length * FOCUS_PADDING_MULTIPLIER

        const finalMin = firstCoordinate - padding;
        const finalMax = lastCoordinate + padding;
        
        const zoomStep = ((finalMax - finalMin) - zoom.value) / ZOOM_ANIMATION_FRAMES_NUMBER
        const minValueStep = (finalMin - min.value) / ZOOM_ANIMATION_FRAMES_NUMBER

        let frame = 0;

        const animateZoomLevel = () => {
            frame++;

            if(frame <= ZOOM_ANIMATION_FRAMES_NUMBER){
                min.value += minValueStep;
                zoom.value += zoomStep;
                max.value = min.value + zoom.value;
            }
            else{
                min.value = finalMin;
                max.value = finalMax;
                zoom.value = finalMax - finalMin

                isFocusing.value = false
                return;
            }
            requestAnimationFrame(animateZoomLevel);
        }

        animateZoomLevel();
        morphToFocus();
    }
    
    const stopFocusing = (resetPose: boolean) => {
        cancelAnimationFrame(rafId.value);
        isAnyGeneSelected.value = false;
        morphToNormal()
        selectedGene.value = null

        if(resetPose){
            max.value = lastPoseBeforeFocus.max
            min.value = lastPoseBeforeFocus.min
            zoom.value = lastPoseBeforeFocus.zoom
        }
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

    onMounted(() => {
        if(!isSetup){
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
        handleHorizontalScroll,
        handleMousedown,
        handleDrag,
        handleMouseup,
        focus,
        stopFocusing,
        getVelocity,
        stopPhysic
    };
}