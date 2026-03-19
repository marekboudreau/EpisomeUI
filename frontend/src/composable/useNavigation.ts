import { ref, onMounted, onUnmounted } from 'vue';
import { INITIAL_GENE_RANGE } from '../constants';

export function useNavigation(){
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

            min.value = mousePose - (zoom.value * mousePercent);
            max.value = min.value + zoom.value;
        }
        else{
            //scroll gauche/droite
            event.preventDefault();
            const newMin = Math.max(0, min.value + event.deltaY * 3);

            min.value = newMin;
            max.value = newMin + zoom.value;
        }
    };

    //drag pour scroller
    const applyInertia = () => {
        if (Math.abs(velocity.value) < 0.1) return;

        const newMin = min.value + velocity.value;
        min.value = Math.max(0, newMin);
        max.value = min.value + zoom.value;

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

        min.value = Math.max(0, minOnMousedown.value - deltaNucleotides);
        max.value = min.value + zoom.value;

        const instantVelocity = min.value - oldMin;
        velocity.value = (velocity.value * 0.2) + (instantVelocity * 0.8);
    };
    const handleMouseup = () => {
        isDragging.value = false;
        applyInertia();
    };


    onMounted(() => {
        window.addEventListener('keydown', handleKey);
        window.addEventListener('keyup', handleKey);
    });
    onUnmounted(() => {
        window.removeEventListener('keydown', handleKey);
        window.removeEventListener('keyup', handleKey);
    });

    return {
        min,
        max,
        zoom,
        isCtrlPressed,
        isDragging,
        isShiftPressed,
        handleHorizontalScroll,
        handleMousedown,
        handleDrag,
        handleMouseup
    };
}