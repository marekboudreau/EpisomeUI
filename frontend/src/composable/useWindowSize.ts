import { ref, onMounted, onUnmounted } from 'vue';

export const width = ref(window.innerWidth);
export const height = ref(window.innerHeight);
let listenersCount = 0;

const update = () => {
  width.value = window.innerWidth;
  height.value = window.innerHeight;
};

export function useWindowSize() {
  onMounted(() => {
    update();
    if (listenersCount === 0) {
      window.addEventListener('resize', update);
    }
    listenersCount++;
  });

  onUnmounted(() => {
    listenersCount--;
    if (listenersCount === 0) {
      window.removeEventListener('resize', update);
    }
  });

  return { width, height };
}