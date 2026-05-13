<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import DragAndDropZone from './DragAndDropZone.vue';
import uPlot, { type AlignedData } from "uplot";
import { useTabStore } from '@/stores/tabStore';
import "uplot/dist/uPlot.min.css";
import { useNavigation } from '@/composable/useNavigation';
import { useWindowSize } from '@/composable/useWindowSize';
import { GRAPH_ZONE_HEIGHT } from '@/constants';

let u: uPlot | undefined = undefined;

const chartRef = ref<HTMLElement | null>(null);
const dotRef = ref<HTMLElement | null>(null);
const labelRef = ref<HTMLElement | null>(null);
const rangeRef = ref<HTMLElement | null>(null);


const { width } = useWindowSize();
const { activePlasmidData } = useTabStore();
const { min, max, isAnyGeneSelected, hoveredRange, setHoveredValueY } = useNavigation();

const emit = defineEmits(['showAlertBox'])

const simplifyData = (data: any[], tolerance = 1.5, minDx = 1000) => {
  if (data.length <= 2) return data;

  const result = [data[0]];
  let lastKept = data[0];

  for (let i = 1; i < data.length - 1; i++) {
    const curr = data[i];
    const dx = Math.abs(curr.nucleoid - lastKept.nucleoid);
    const dy = Math.abs(curr.percent - lastKept.percent);

    if (dy > tolerance || dx > minDx) {
      result.push(curr);
      lastKept = curr;
    }
  }

  result.push(data[data.length - 1]);
  return result;
};


const dots = computed<AlignedData>(() => {
  const tolerance = isAnyGeneSelected.value ? 0.1 : 1.5;
  const minDx = isAnyGeneSelected.value ? 20 : 1000;
  const cleanData = simplifyData(activePlasmidData.value, tolerance, minDx);

  return [
    cleanData.map(dot => dot.nucleoid),
    cleanData.map(dot => dot.percent)
  ];
});


const opts: any = {
  width: width.value,
  height: GRAPH_ZONE_HEIGHT,
  padding: [0, 0, 0, 0],
  legend: { show: false },
  scales: {
    x: { time: false },
    y: { min: 0, max: 100, range: () => [0, 100] }
  },
  cursor: {
    x: false,
    y: false,
    drag: { x: false, y: false },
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
    const gradient = ctx?.createLinearGradient(0, 0, 0, GRAPH_ZONE_HEIGHT);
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
          paths: isAnyGeneSelected.value ? undefined : uPlot.paths.spline!(),
          fill: gradient || "rgba(0, 182, 255, 0.1)"
        }

      ],
      hooks: {
        setCursor: [
          (u: uPlot) => {
            const { left, top, idx } = u.cursor;
            const label = labelRef.value;
            const dot = dotRef.value;

            if (idx == null || left == null || !u.data[1] || !label || !dot) {
              dot && (dot.style.display = 'none');
              label && (label.style.display = 'none');
              return;
            }

            const valueY = u.data[1][idx];
            if (valueY == null) {
              dot.style.display = 'none';
              label.style.display = 'none';
              return;
            }

            const x = Math.round((u.bbox.left / devicePixelRatio) + left!);
            const y = Math.round((u.bbox.top / devicePixelRatio) + u.valToPos(valueY, 'y'));

            if (top! < y - 10) {
              dot.style.display = 'none';
              label.style.display = 'none';
              u.over.style.cursor = '';
              return;
            }

            u.over.style.cursor = 'pointer';
            dot.style.display = '';
            dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;

            label.style.display = 'block';
            label.style.transform = `translate3d(${x}px, ${y - 20}px, 0)`;
            label.textContent = `${valueY.toFixed(2)}%`;
          }
        ]
      },
    };
    u = new uPlot(finalOpts, dots.value, chartRef.value);
  }
};

onMounted(() => {
  initPlot();
});

watch(width, (newWidth) => {
  if (u && chartRef.value) {
    u.setSize({ width: chartRef.value.offsetWidth, height: GRAPH_ZONE_HEIGHT });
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

watch([activePlasmidData, isAnyGeneSelected], () => {
  if (!u) initPlot();
  if (u) {
    initPlot();
    updateScale();
    updateHoveredRange();
  }
});



watch([min, max, width, hoveredRange], () => {
  updateScale();
  updateHoveredRange();
});

const updateHoveredRange = () => {
  if (!rangeRef.value || !u) return;
  
  if (!hoveredRange.value) {
    rangeRef.value.style.display = 'none';
    setHoveredValueY(null);
    return;
  }

  const target = hoveredRange.value.start;
  const data = activePlasmidData.value;
  
  if (data && data.length > 0) {
    let low = 0;
    let high = data.length - 1;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      const midVal = data[mid];
      if (midVal && midVal.nucleoid < target) low = mid + 1;
      else high = mid;
    }
    
    // Check if previous point is closer
    let closest = data[low];
    if (low > 0) {
      const prev = data[low - 1];
      if (prev && closest && Math.abs(target - prev.nucleoid) < Math.abs(target - closest.nucleoid)) {
        closest = prev;
      }
    }
    
    if (closest) {
      setHoveredValueY(closest.percent);
    }
  }

  const startX = u.valToPos(hoveredRange.value.start, 'x', true);
  const endX = u.valToPos(hoveredRange.value.end, 'x', true);
  
  const left = Math.min(startX, endX);
  const width = Math.abs(endX - startX);
  
  // Use a minimum width for visibility if the range is very small
  const finalWidth = Math.max(width, 2);

  rangeRef.value.style.display = 'block';
  rangeRef.value.style.transform = `translate3d(${left}px, 0, 0)`;
  rangeRef.value.style.width = `${finalWidth}px`;
};



onUnmounted(() => {
  u?.destroy();
});
</script>

<template>
  <div class="graph-container">
    <div class="graph-relative-wrapper">
      <DragAndDropZone @showAlertBox="emit('showAlertBox', $event)" v-show="activePlasmidData.length === 0" :isInPlasmidGraphZone="true" />
      <div class="graph" v-show="activePlasmidData.length > 0" ref="chartRef" />

      <div id="hover-dot" class="dot" ref="dotRef" v-show="activePlasmidData.length > 0"></div>
      <div id="hover-label" class="label" ref="labelRef" v-show="activePlasmidData.length > 0"></div>
      <div id="hover-range" class="range-zone" ref="rangeRef" v-show="activePlasmidData.length > 0"></div>
    </div>

  </div>
</template>

<style>
.graph-container {
  position: absolute;
  left: 0;
  right: 0;
  height: v-bind("GRAPH_ZONE_HEIGHT + 'px'");
  width: 100%;
  z-index: 0;
  background-color: var(--graph-background-color);
}

.graph-relative-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
}

.graph {
  pointer-events: auto;
}

.dot {
  position: absolute;
  pointer-events: none;
  top: 0;
  left: 0;

  width: 12px;
  height: 12px;
  margin-left: -6px;
  margin-top: -6px;

  border-radius: 50%;
  background-color: var(--primary-color);

  z-index: 10;
  box-shadow: 0 0 20px rgba(0, 182, 255, 0.4);
  will-change: transform;
}

.label {
  position: absolute;
  pointer-events: none;
  top: 0;
  left: 0;
  display: none;

  color: var(--text-color, #00B6FF);
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  text-align: center;
  margin-left: -20px;

  z-index: 10;
  will-change: transform;
}

.range-zone {
  position: absolute;
  top: 0;
  bottom: 0;
  background-color: rgba(128, 128, 128, 0.3);
  border-left: 1px solid rgba(128, 128, 128, 0.5);
  border-right: 1px solid rgba(128, 128, 128, 0.5);
  pointer-events: none;
  z-index: 5;
  display: none;
}
</style>
