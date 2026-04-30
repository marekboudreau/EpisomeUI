<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import DragAndDropZone from './DragAndDropZone.vue';
import uPlot, { type AlignedData } from "uplot";
import { useTabStore } from '@/stores/tabStore';
import "uplot/dist/uPlot.min.css";
import { useNavigation } from '@/composable/useNavigation';
import { useWindowSize } from '@/composable/useWindowSize';

let u: uPlot | undefined = undefined;
const chartRef = ref<HTMLElement | null>(null);

const { width } = useWindowSize();
const { activePlasmidData } = useTabStore();
const { min, max } = useNavigation();

const opts: any = {
  width: width.value,
  height: 250,
  padding: [0, 0, 0, 0],
  legend: { show: false },
  scales: {
    x: { time: false },
    y: { min: 0, max: 100 }
  },

  series: [
    {},
    {
      label: "Percent",
      stroke: "#00B6FF",
      width: 2
    }
  ],
  axes: [
    { show: false },
    { show: false }
  ]
}

const dots = computed<AlignedData>(() => {
  return [
    activePlasmidData.value.map(dot => dot.nucleoid),
    activePlasmidData.value.map(dot => dot.percent)
  ];
});

const initPlot = () => {
  if (u) u.destroy();
  if (chartRef.value && activePlasmidData.value.length > 0) {
    const finalOpts = {
      ...opts,
      width: chartRef.value.offsetWidth || width.value,
    };
    u = new uPlot(finalOpts, dots.value, chartRef.value);
  }
};

onMounted(() => {
  initPlot();
});

watch(width, (newWidth) => {
  if (u && chartRef.value) {
    u.setSize({ width: chartRef.value.offsetWidth, height: 250 });
  }
});

const updateScale = () => {
  if (!u) return;
  const MARGIN = 40;
  const currentWidth = width.value;
  const drawingWidth = currentWidth - (MARGIN * 2);
  const ratio = (max.value - min.value) / drawingWidth;

  const virtualMin = min.value - (MARGIN * ratio);
  const virtualMax = max.value + (MARGIN * ratio);

  u.setScale('x', { min: virtualMin, max: virtualMax });
};

watch([activePlasmidData], () => {
  if (!u) initPlot();
  if (u) {
    u.setData(dots.value, false);
    updateScale();
  }
}, { deep: true });

watch([min, max, width], () => {
  updateScale();
});

onUnmounted(() => {
  u?.destroy();
});
</script>

<template>
  <div class="graph-container">
    <DragAndDropZone v-show="activePlasmidData.length === 0" :isInPlasmidGraphZone="true" />
    <div class="graph" v-show="activePlasmidData.length > 0" ref="chartRef" />
  </div>
</template>

<style>
.graph-container {
  position: absolute;
  left: 0;
  right: 0;
  height: 250px;
  width: 100%;
  z-index: 0;
  background-color: var(--graph-background-color);
}

.graph {
  width: 100%;
  height: 100%;
}
</style>