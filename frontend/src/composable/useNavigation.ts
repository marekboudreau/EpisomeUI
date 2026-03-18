import { ref, onMounted, onUnmounted } from 'vue';
import { INITIAL_GENE_RANGE } from '../constants';

export function useNavigation(){
    const zoom = ref(INITIAL_GENE_RANGE);
    const min = ref(0);
    const max = ref(INITIAL_GENE_RANGE);
    const isCtrlPressed = ref(false);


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
        handleHorizontalScroll
    };
}