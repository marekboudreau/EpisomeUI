import { ref } from 'vue';

const width = ref(window.innerWidth);
const height = ref(window.innerHeight);

const update = () => {
  width.value = window.innerWidth;
  height.value = window.innerHeight;
};

// Pas besoin de onMounted, on attache l'écouteur directement au chargement du module
// Cela permet d'utiliser useWindowSize n'importe où, même hors des composants.
window.addEventListener('resize', update);

export function useWindowSize() {
  return { width, height };
}