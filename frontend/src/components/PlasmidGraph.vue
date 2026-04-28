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
const { activePlasmidData, hasPlasmidReader } = useTabStore();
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
  if (chartRef.value && hasPlasmidReader.value) {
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

watch(hasPlasmidReader, (newVal) => {
  if (newVal) {
    // Wait for DOM to show the element before computing offsetWidth
    requestAnimationFrame(() => {
        initPlot();
    });
  } else if (!newVal && u) {
    u.destroy();
    u = undefined;
  }
});

watch(activePlasmidData, () => {
  if (u) {
    u.setData(dots.value, false);
  }
}, { deep: true });

watch([min, max], ([newMin, newMax]) => {
  if (u) {
    u.setScale('x', {
      min: newMin,
      max: newMax,
    });
  }
});

onUnmounted(() => {
  u?.destroy();
});
</script>

<template>
  <div class="graph-container">
    <DragAndDropZone v-show="!hasPlasmidReader" :isInPlasmidGraphZone="true" />
    <div class="graph" v-show="hasPlasmidReader" ref="chartRef" />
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