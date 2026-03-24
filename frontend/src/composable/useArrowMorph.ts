import { ref } from "vue";

const DEFAULT_ARROW_HEIGHT = 30;
const DEFAULT_ARROW_TIP_SIZE = 25

const arrowHeight = ref(DEFAULT_ARROW_HEIGHT)
const arrowTipSize = ref(DEFAULT_ARROW_TIP_SIZE);

export function useArrowMorph(){
    const MorphArrowToFocus = () => {
        arrowHeight.value = 250;
        arrowTipSize.value = 5;
    }

    const morphArrowToNormal = () => {
        arrowHeight.value = DEFAULT_ARROW_HEIGHT;
        arrowTipSize.value = DEFAULT_ARROW_TIP_SIZE;
    }

    return{
        arrowHeight,
        arrowTipSize,
        morphArrowToNormal,
        MorphArrowToFocus
    }
}