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

const simplifyData = (data: any[], tolerance = 1.5) => {
  if (data.length <= 2) return data;

  const result = [data[0]];
  let lastKept = data[0];

  for (let i = 1; i < data.length - 1; i++) {
    const curr = data[i];
    const dx = Math.abs(curr.nucleoid - lastKept.nucleoid);
    const dy = Math.abs(curr.percent - lastKept.percent);

    if (dy > tolerance || dx > 1000) {
      result.push(curr);
      lastKept = curr;
    }
  }

  result.push(data[data.length - 1]);
  return result;
};

const dots = computed<AlignedData>(() => {
  const cleanData = simplifyData(activePlasmidData.value);

  return [
    cleanData.map(dot => dot.nucleoid),
    cleanData.map(dot => dot.percent)
  ];
});

const opts: any = {
  width: width.value,
  height: 250,
  padding: [0, 0, 0, 0],
  legend: { show: false },
  scales: {
    x: { time: false },
    y: { min: 0, max: 100 }
  },
  cursor: {
    points: { show: false }
  },
  series: [
    {},
    {
      label: "Percent",
      stroke: "#00B6FF",
      width: 2,
      paths: uPlot.paths.spline!(),
      points: { show: false },
      fill: "rgba(0, 182, 255, 0.1)",
    }
  ],
  axes: [
    { show: false },
    { show: false }
  ]
}

const initPlot = () => {
  if (u) u.destroy();
  if (chartRef.value && activePlasmidData.value.length > 0) {

    const ctx = document.createElement('canvas').getContext('2d');
    const gradient = ctx?.createLinearGradient(0, 0, 0, 250);
    if (gradient) {
      gradient.addColorStop(0, "rgba(0, 182, 255, 0.3)");
      gradient.addColorStop(1, "rgba(0, 182, 255, 0.1)");
    }

    const finalOpts = {
      ...opts,
      width: chartRef.value.offsetWidth || width.value,
      series: [
        {},
        {
          ...opts.series[1],
          fill: gradient || "rgba(0, 182, 255, 0.1)"
        }
      ]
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