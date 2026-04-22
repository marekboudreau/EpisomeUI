import { ref } from 'vue';

const width = ref(window.innerWidth);
const height = ref(window.innerHeight);

const update = () => {
  width.value = window.innerWidth;
  height.value = window.innerHeight;
};

window.addEventListener('resize', update);

export function useWindowSize() {
  return { width, height };
}