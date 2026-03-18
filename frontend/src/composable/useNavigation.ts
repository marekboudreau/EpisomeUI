import { ref, onMounted, onUnmounted } from 'vue';
import { INITIAL_GENE_RANGE } from '../constants';

export function useNavigation(){
    const zoom = ref(INITIAL_GENE_RANGE);
    const min = ref(0);
    const max = ref(INITIAL_GENE_RANGE);
    const isCtrlPressed = ref(false);

    const isDragging = ref(false);
    const mousedownPose = ref(0);
    const minOnMousedown = ref(0);

    const handleKey = (event: KeyboardEvent) => {
        isCtrlPressed.value = event.ctrlKey;
    };

    const handleHorizontalScroll = (event: WheelEvent) => {
        if(isCtrlPressed.value){
            //zoom
            const screenZone = (event.currentTarget as HTMLElement).getBoundingClientRect();
            const mousePercent = (event.clientX - screenZone.left) / screenZone.width
            const mousePose = min.value + (mousePercent * (max.value - min.value));

            zoom.value = Math.max(100, zoom.value + event.deltaY * 2);

            min.value = mousePose - (zoom.value * mousePercent);
            max.value = min.value + zoom.value;
        }
        else{
            //scroll gauche/droite
            event.preventDefault();
            const newMin = Math.max(0, min.value + event.deltaY);

            min.value = newMin;
            max.value = newMin + zoom.value;
        }
    };

    //drag pour scroller
    const handleMousedown = (e: MouseEvent) => {
        if (isCtrlPressed.value) return;
        
        isDragging.value = true;
        mousedownPose.value = e.clientX;
        minOnMousedown.value = min.value;
    };
    const handleDrag = (e: MouseEvent) => {
        if (!isDragging.value) return;
        const move = e.clientX - mousedownPose.value;
        
        const screenWidth = window.innerWidth;
        const nucleotidesPerPixel = (max.value - min.value) / screenWidth;
        const deltaNucleotides = move * nucleotidesPerPixel;

        const newMin = minOnMousedown.value - deltaNucleotides;
        min.value = Math.max(0, newMin);
        max.value = min.value + zoom.value;
    };
    const handleMouseup = () => {
        isDragging.value = false;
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
        handleHorizontalScroll,
        handleMousedown,
        handleDrag,
        handleMouseup
    };
}