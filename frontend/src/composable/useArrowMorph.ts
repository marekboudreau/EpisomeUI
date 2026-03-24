import { ref } from "vue";
import { useArrowStyle } from "./useArrowStyle";

const DEFAULT_ARROW_HEIGHT = 30;
const DEFAULT_ARROW_TIP_SIZE = 25

const height = ref(DEFAULT_ARROW_HEIGHT)
const tipSize = ref(DEFAULT_ARROW_TIP_SIZE);

export function useArrowMorph(){
    const morphToFocus = () => {
        height.value = 250;
        tipSize.value = 5;
    }

    const morphToNormal = () => {
        height.value = DEFAULT_ARROW_HEIGHT;
        tipSize.value = DEFAULT_ARROW_TIP_SIZE;
    }

    return{
        height, 
        tipSize, 
        morphToFocus, 
        morphToNormal
    }

}