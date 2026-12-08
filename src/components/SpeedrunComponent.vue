<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import mapImage from '@/assets/silksong-map.webp'
import {
  SILKSONG_MAP_HEIGHT,
  SILKSONG_MAP_WIDTH,
} from '@/data/silksongMap.js'
import {
  SPEEDRUN_ROUTES,
  SPEEDRUN_STEPS,
} from '@/data/speedrunRoutes.js'

const selectedRouteIds = ref(['mist'])
const selectedStepId = ref(null)
const activeGroupId = ref(null)
const selectedSegmentKey = ref(null)

const FIXED_GROUPS = [
  { key: 'bellhart', title: '钟心镇', point: [1096, 1122], radius: 58 },
  { key: 'city', title: '圣堡车站 / 特罗比奥', point: [1483, 600], radius: 36 },
  { key: 'cradle', title: '摇篮', point: [1350, 145], radius: 92 },
]
const stageRef = ref(null)
const stageSize = reactive({ width: 0, height: 0 })
const offset = reactive({ x: 0, y: 0 })
const scale = ref(1)
const MIN_SCALE = 0.6
const MAX_SCALE = 3.2
let panState = null

const MAP_ASPECT = SILKSONG_MAP_WIDTH / SILKSONG_MAP_HEIGHT
const canvasHeight = computed(() => stageSize.width / MAP_ASPECT)
const canvasStyle = computed(() => ({
  width: `${stageSize.width}px`,
  height: `${canvasHeight.value}px`,
  transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale.value})`,
}))

function onPanDown(event) {
  if (event.target.closest('.route-node, .route-popover')) return
  panState = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y }
  event.currentTarget.setPointerCapture?.(event.pointerId)
}

function onPanMove(event) {
  if (!panState) return
  offset.x = panState.ox + event.clientX - panState.x
  offset.y = panState.oy + event.clientY - panState.y
}

function onPanUp() {
  panState = null
}

function zoomAt(factor, clientX, clientY) {
  const next = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale.value * factor))
  if (next === scale.value) return
  const rect = stageRef.value.getBoundingClientRect()
  const x = clientX - rect.left
  const y = clientY - rect.top
  offset.x = x - (x - offset.x) * (next / scale.value)
  offset.y = y - (y - offset.y) * (next / scale.value)
  scale.value = next
}

function zoomBy(factor) {
  const rect = stageRef.value.getBoundingClientRect()
  zoomAt(factor, rect.left + rect.width / 2, rect.top + rect.height / 2)
}

function onWheel(event) {
  zoomAt(event.deltaY < 0 ? 1.15 : 1 / 1.15, event.clientX, event.clientY)
}

function resetView() {
  scale.value = 1
  offset.x = 0
  offset.y = 0
}

let resizeObserver
onMounted(() => {
  resizeObserver = new ResizeObserver(([entry]) => {
    stageSize.width = entry.contentRect.width
    stageSize.height = entry.contentRect.height
  })
  resizeObserver.observe(stageRef.value)
})
onBeforeUnmount(() => resizeObserver?.disconnect())

const activeRoutes = computed(() =>
  SPEEDRUN_ROUTES.filter((route) => selectedRouteIds.value.includes(route.id)),
)

const primaryRoute = computed(() => activeRoutes.value[0] || null)

const segments = computed(() => {
  const result = []
  for (const route of activeRoutes.value) {
    route.segments.forEach((segment, routeIndex) => {
      const from = SPEEDRUN_STEPS[segment.from]
      const to = SPEEDRUN_STEPS[segment.to]
      result.push({ ...segment, route, routeIndex, fromPoint: from.point, toPoint: to.point })
    })
  }
  return result
})

const nodes = computed(() => {
  const map = new Map()
  for (const route of activeRoutes.value) {
    route.steps.forEach((stepId, index) => {
      const step = SPEEDRUN_STEPS[stepId]
      if (!step) return
      if (!map.has(stepId)) {
        map.set(stepId, {
          ...step,
          routes: [],
          primaryIndex: index,
        })
      }
      map.get(stepId).routes.push({ route, index })
    })
  }
  return [...map.values()]
})

const selectedStep = computed(() =>
  selectedStepId.value ? SPEEDRUN_STEPS[selectedStepId.value] : null,
)

const activeGroup = computed(() =>
  activeGroupId.value ? displayNodes.value.find((node) => node.id === activeGroupId.value) : null,
)

const displayNodes = computed(() => {
  const result = []
  for (const node of nodes.value) {
    const group = FIXED_GROUPS.find(
      (item) => Math.hypot(node.point[0] - item.point[0], node.point[1] - item.point[1]) <= item.radius,
    )
    if (!group) {
      result.push(node)
      continue
    }
    const id = `group:${group.key}`
    let aggregate = result.find((entry) => entry.id === id)
    if (!aggregate) {
      aggregate = {
        id,
        title: group.title,
        point: group.point,
        type: 'group',
        isGroup: true,
        count: 0,
        steps: [],
      }
      result.push(aggregate)
    }
    aggregate.count += 1
    aggregate.steps.push(node)
  }
  return result
})

const groupPopoverBelow = computed(
  () =>
    Boolean(activeGroup.value) &&
    activeGroup.value.point[1] / SILKSONG_MAP_HEIGHT < 0.3,
)

const groupPopoverStyle = computed(() => {
  if (!activeGroup.value) return {}
  return {
    left: `${offset.x + (activeGroup.value.point[0] / SILKSONG_MAP_WIDTH) * stageSize.width * scale.value}px`,
    top: `${offset.y + (activeGroup.value.point[1] / SILKSONG_MAP_HEIGHT) * canvasHeight.value * scale.value}px`,
  }
})

function openGroup(group) {
  selectedSegmentKey.value = null
  selectedStepId.value = null
  activeGroupId.value = group.id
}

function selectGroupStep(step) {
  selectedSegmentKey.value = null
  activeGroupId.value = null
  selectedStepId.value = step.id
}


const activeStepList = computed(() => {
  if (!primaryRoute.value) return []
  return primaryRoute.value.steps.map((stepId, index) => ({
    ...SPEEDRUN_STEPS[stepId],
    index,
  }))
})

const selectedStepRoutes = computed(() => {
  if (!selectedStep.value) return []
  return nodes.value
    .find((node) => node.id === selectedStep.value.id)
    ?.routes.map(({ route, index }) => `${route.name} · 第 ${index + 1} 步`) || []
})

const selectedStepStyle = computed(() => {
  if (!selectedStep.value) return {}
  return {
    left: `${offset.x + (selectedStep.value.point[0] / SILKSONG_MAP_WIDTH) * stageSize.width * scale.value}px`,
    top: `${offset.y + (selectedStep.value.point[1] / SILKSONG_MAP_HEIGHT) * canvasHeight.value * scale.value}px`,
  }
})

const selectedStepBelow = computed(
  () =>
    Boolean(selectedStep.value) &&
    selectedStep.value.point[1] / SILKSONG_MAP_HEIGHT < 0.3,
)

function toggleRoute(routeId) {
  selectedRouteIds.value = [routeId]
  selectedSegmentKey.value = null
  selectedStepId.value = null
  activeGroupId.value = null
}

const NODE_COLORS = {
  start: '#2563eb',
  boss: '#c2410c',
  ability: '#0f766e',
  guide: '#b7791f',
  branch: '#7c3aed',
  backtrack: '#64748b',
  end: '#be123c',
  station: '#0891b2',
  area: '#2563eb',
  item: '#7c3aed',
}

function nodeColor(type) {
  return NODE_COLORS[type] || '#475569'
}

function nodeBackground(node) {
  if (!node.isGroup) return nodeColor(node.type)
  const colors = [...new Set(node.steps.map((step) => nodeColor(step.type)))]
  if (colors.length < 2) return colors[0]
  const span = 360 / colors.length
  return `conic-gradient(${colors.map((color, index) => `${color} ${index * span}deg ${(index + 1) * span}deg`).join(', ')})`
}

function segmentKey(segment) {
  return `${segment.route.id}:${segment.routeIndex}`
}

const selectedSegment = computed(() =>
  selectedSegmentKey.value
    ? segments.value.find((segment) => segmentKey(segment) === selectedSegmentKey.value)
    : null,
)

function isSegmentActive(segment) {
  if (selectedSegment.value) {
    if (
      segment.route === selectedSegment.value.route &&
      Math.abs(segment.routeIndex - selectedSegment.value.routeIndex) <= 1
    ) {
      return true
    }
    const ends = new Set([selectedSegment.value.from, selectedSegment.value.to])
    return ends.has(segment.from) || ends.has(segment.to)
  }
  const ids = activeGroup.value
    ? activeGroup.value.steps.map((step) => step.id)
    : selectedStepId.value
      ? [selectedStepId.value]
      : []
  return ids.includes(segment.from) || ids.includes(segment.to)
}

function isSegmentSelected(segment) {
  return selectedSegmentKey.value === segmentKey(segment)
}

function selectSegment(segment, event) {
  event?.stopPropagation()
  selectedSegmentKey.value = segmentKey(segment)
  selectedStepId.value = null
  activeGroupId.value = null
}

function stepClass(step) {
  return `is-${step.type}`
}

function nodeStyle(step) {
  return {
    left: `${offset.x + (step.point[0] / SILKSONG_MAP_WIDTH) * stageSize.width * scale.value}px`,
    top: `${offset.y + (step.point[1] / SILKSONG_MAP_HEIGHT) * canvasHeight.value * scale.value}px`,
    background: nodeBackground(step),
  }
}

function segmentPath(segment, index) {
  const [x1, y1] = segment.fromPoint
  const [x2, y2] = segment.toPoint
  const via = segment.via || []
  if (segment.stationJump || segment.special || via.length) {
    let points = [[x1, y1], ...via, [x2, y2]]
    if ((segment.stationJump || segment.special) && via.length === 0) {
      points.splice(1, 0, [(x1 + x2) / 2, (y1 + y2) / 2])
    }
    if (segment.offset && points.length > 2) {
      points = points.map(([x, y], i) => {
        if (i === 0 || i === points.length - 1) return [x, y]
        const [px, py] = points[i - 1]
        const [nx, ny] = points[i + 1]
        const dx = nx - px
        const dy = ny - py
        const length = Math.hypot(dx, dy) || 1
        return [x - (dy / length) * segment.offset, y + (dx / length) * segment.offset]
      })
    }
    return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ')
  }
  const dx = x2 - x1
  const dy = y2 - y1
  const distance = Math.hypot(dx, dy) || 1
  const bend = Math.min(90, distance * 0.16) * (index % 2 === 1 ? -1 : 1)
  const cx = Math.max(20, Math.min(SILKSONG_MAP_WIDTH - 20, (x1 + x2) / 2 - (dy / distance) * bend))
  const cy = Math.max(20, Math.min(SILKSONG_MAP_HEIGHT - 20, (y1 + y2) / 2 + (dx / distance) * bend))
  return `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`
}

function selectStep(stepId) {
  selectedSegmentKey.value = null
  activeGroupId.value = null
  selectedStepId.value = stepId
}
</script>

<template>
  <section class="speedrun">
    <div class="speedrun-topbar">
      <div class="route-switches" role="group" aria-label="速通路线">
        <button
          v-for="route in SPEEDRUN_ROUTES"
          :key="route.id"
          type="button"
          class="route-switch"
          :class="{ 'is-active': selectedRouteIds.includes(route.id) }"
          :aria-pressed="selectedRouteIds.includes(route.id)"
          @click="toggleRoute(route.id)"
        >
          {{ route.name }}
          <span class="route-count">{{ route.steps.length }}</span>
        </button>
      </div>
      <div class="speedrun-legend">
        <span><i class="legend-line is-forward" />前进</span>
        <span><i class="legend-line is-backtrack" />回头</span>
        <span><b>?</b> 攻略</span>
        <span><i class="legend-station-dot" />车站</span>
        <div class="map-zoom">
          <button type="button" title="缩小" @click="zoomBy(1 / 1.2)">−</button>
          <button type="button" class="zoom-value" title="复位" @click="resetView">{{ Math.round(scale * 100) }}%</button>
          <button type="button" title="放大" @click="zoomBy(1.2)">+</button>
        </div>
      </div>
    </div>

    <div class="speedrun-layout">
      <div class="speedrun-map-card">
        <div ref="stageRef" class="speedrun-map-stage" @wheel.prevent="onWheel">
          <div class="speedrun-map-canvas" :style="canvasStyle" @pointerdown="onPanDown" @pointermove="onPanMove" @pointerup="onPanUp" @pointercancel="onPanUp">
            <img :src="mapImage" alt="丝之歌速通路线地图" draggable="false" />
            <svg
              class="route-svg"
              :class="{ 'has-selection': selectedStepId || activeGroupId || selectedSegmentKey }"
              :viewBox="`0 0 ${SILKSONG_MAP_WIDTH} ${SILKSONG_MAP_HEIGHT}`"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
<defs>
                <marker id="flow-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="4" markerHeight="4" orient="auto">
                  <path d="M0 0 8 4 0 8z" fill="#ffffff" />
                </marker>
              </defs>
              <g v-for="(segment, index) in segments" :key="`${segment.route.id}-${index}`">
                <path
                  class="route-line"
                  :class="{ 'is-active': isSegmentActive(segment), 'is-selected': isSegmentSelected(segment) }"
                  :d="segmentPath(segment, index)"
                  fill="none"
                  :stroke="segment.route.color"
                  stroke-width="6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <path
                  class="route-flow"
                  :class="{ 'is-active': isSegmentActive(segment), 'is-selected': isSegmentSelected(segment) }"
                  :d="segmentPath(segment, index)"
                  fill="none"
                  stroke="rgb(255 255 255 / 78%)"
                  stroke-width="3"
                  stroke-dasharray="2 18"
                  stroke-linecap="round"
                />
                <path
                  class="route-hit"
                  :d="segmentPath(segment, index)"
                  fill="none"
                  stroke="transparent"
                  stroke-width="20"
                  @pointerdown.stop
                  @click="selectSegment(segment, $event)"
                />
              </g>
            </svg>


          </div>
            <button
              v-for="node in displayNodes"
              :key="node.id"
              type="button"
              class="route-node"
              :class="[stepClass(node), { 'is-selected': selectedStepId === node.id || activeGroupId === node.id, 'is-group': node.isGroup }]"
              :style="nodeStyle(node)"
              :title="node.title"
              :aria-label="node.isGroup ? `${node.title}，${node.count} 个步骤` : `${node.primaryIndex + 1}. ${node.title}`"
              @click="node.isGroup ? openGroup(node) : selectStep(node.id)"
            >
            </button>

            <div
              v-if="activeGroup"
              class="route-popover group-popover"
              :class="{ 'is-below': groupPopoverBelow }"
              :style="groupPopoverStyle"
              @click.stop
            >
              <button type="button" class="popover-close" title="关闭" aria-label="关闭" @click="activeGroupId = null">×</button>
              <span class="popover-kicker">聚合点</span>
              <h3>{{ activeGroup.title }}</h3>
              <div class="group-steps">
                <button
                  v-for="step in activeGroup.steps"
                  :key="step.id"
                  type="button"
                  @click="selectGroupStep(step)"
                >
                  <b>{{ step.primaryIndex + 1 }}</b>
                  <span>{{ step.title }}</span>
                </button>
              </div>
            </div>

            <div
              v-else-if="selectedStep"
              class="route-popover"
              :class="{ 'is-below': selectedStepBelow }"
              :style="selectedStepStyle"
              @click.stop
            >
              <button type="button" class="popover-close" title="关闭" aria-label="关闭" @click="selectedStepId = null">×</button>
              <span class="popover-kicker">{{ selectedStep.area }}</span>
              <h3>{{ selectedStep.title }}</h3>
              <p v-if="selectedStepRoutes.length" class="popover-route">{{ selectedStepRoutes.join(' / ') }}</p>
              <ul>
                <li v-for="tip in selectedStep.tips" :key="tip">{{ tip }}</li>
              </ul>
            </div>
        </div>
      </div>

      <aside class="speedrun-side">
        <div class="step-list">
          <button
            v-for="step in activeStepList"
            :key="step.id"
            type="button"
            class="step-row"
            :class="[stepClass(step), { 'is-selected': selectedStepId === step.id }]"
            @click="selectStep(step.id)"
          >
            <span class="step-number">{{ step.index + 1 }}</span>
            <span class="step-copy"><strong>{{ step.title }}</strong></span>
          </button>
        </div>
      </aside>
    </div>
  </section>
</template>

<style scoped lang="scss">
.speedrun {
  display: flex;
  height: 100%;
  max-width: 1440px;
  margin: 0 auto;
  flex-direction: column;
  padding: 12px 18px 14px;
  box-sizing: border-box;
}

.speedrun-head {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 18px;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 12px;

  h2 {
    margin: 0 0 4px;
    color: #1f2d3d;
    font-size: 1.1rem;
  }

  p {
    margin: 0;
    color: #8a94a6;
    font-size: 0.76rem;
  }
}

.route-switches {
  display: inline-flex;
  padding: 2px;
  border: 1px solid #e2e6ed;
  border-radius: 9px;
  background: #f3f5f8;
}

.route-switch {
  display: inline-flex;
  gap: 5px;
  align-items: center;
  padding: 5px 11px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: #5b626d;
  font: inherit;
  font-size: 0.78rem;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    color 0.15s ease,
    box-shadow 0.15s ease;

  &:hover {
    color: royalblue;
  }

  &.is-active {
    background: #fff;
    color: royalblue;
    font-weight: 600;
    box-shadow: 0 1px 4px rgb(17 24 39 / 12%);
  }
}

.route-count {
  min-width: 17px;
  padding: 1px 4px;
  border-radius: 999px;
  background: #eef2f7;
  color: #8a94a6;
  font-size: 0.68rem;
  font-weight: 500;
  text-align: center;
}



.speedrun-topbar {
  display: flex;
  flex: none;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  flex-direction: row-reverse;
  margin-bottom: 8px;
}

.speedrun-layout {
  display: grid;
  flex: 1;
  grid-template-columns: minmax(0, 1fr) 224px;
  gap: 10px;
  min-height: 0;
}

.speedrun-map-card {
  position: relative;
  display: flex;
  flex: 1;
  min-width: 0;
  min-height: 0;
  flex-direction: column;
  padding: 8px;
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  background: #fff;
}

.speedrun-map-stage {
  position: relative;
  flex: 1;
  width: 100%;
  min-height: 0;
  margin: 0 auto;
  overflow: hidden;
  border-radius: 8px;
  background: #0b111b;
  cursor: grab;
  touch-action: none;
}

.speedrun-map-canvas {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
  will-change: transform;

  > img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: fill;
    user-select: none;
  }
}

.route-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.route-line {
  opacity: 0.86;
  transition: opacity 0.15s ease, stroke-width 0.15s ease;
}

.route-line.is-active {
  opacity: 1;
  stroke-width: 7;
}

.route-line.is-selected {
  stroke-width: 9;
}

.route-hit {
  cursor: pointer;
  pointer-events: stroke;
}

.route-svg.has-selection .route-line:not(.is-active) {
  opacity: 0.16;
}

.route-flow.is-selected {
  stroke-width: 4;
}

.route-flow {
  opacity: 0.95;
  animation: route-flow 1.35s linear infinite;
  pointer-events: none;
}

.route-svg.has-selection .route-flow:not(.is-active) {
  opacity: 0.1;
}

@keyframes route-flow {
  to {
    stroke-dashoffset: -40;
  }
}

.route-node {
  position: absolute;
  z-index: 2;
  display: grid;
  width: 12px;
  height: 12px;
  padding: 0;
  border: 2px solid #fff;
  border-radius: 50%;
  background: #2563eb;
  color: #fff;
  cursor: pointer;
  place-items: center;
  transform: translate(-50%, -50%);
  box-shadow: 0 1px 5px rgb(0 0 0 / 50%);
  transition: transform 0.12s ease, box-shadow 0.12s ease;

  &::before {
    position: absolute;
    inset: -7px;
    border-radius: 50%;
    content: "";
  }

  &:hover,
  &.is-selected {
    z-index: 5;
    transform: translate(-50%, -50%) scale(1.45);
    box-shadow: 0 0 0 3px rgb(255 255 255 / 35%), 0 2px 8px rgb(0 0 0 / 45%);
  }

  &.is-boss {
    background: #c2410c;
  }

  &.is-ability {
    background: #0f766e;
  }

  &.is-guide {
    background: #b7791f;
  }

  &.is-branch {
    background: #7c3aed;
  }

  &.is-backtrack {
    background: #64748b;
  }

  &.is-station {
    background: #0891b2;
  }

  &.is-end {
    background: #be123c;
  }
}





.route-popover {
  position: absolute;
  z-index: 8;
  width: 300px;
  max-width: calc(100% - 16px);
  box-sizing: border-box;
  padding: 12px 32px 12px 14px;
  border: 1px solid rgb(255 255 255 / 16%);
  border-radius: 12px;
  background: rgb(16 22 32 / 96%);
  box-shadow: 0 14px 40px rgb(0 0 0 / 45%);
  color: #e8eef7;
  backdrop-filter: blur(10px);
  transform: translate(-50%, calc(-100% - 16px));

  &.is-below {
    transform: translate(-50%, 16px);
  }

  &::after {
    position: absolute;
    bottom: -7px;
    left: 50%;
    border: 7px solid transparent;
    border-top-color: rgb(16 22 32 / 96%);
    border-bottom: 0;
    content: "";
    transform: translateX(-50%);
  }

  &.is-below::after {
    top: -7px;
    bottom: auto;
    border-top: 0;
    border-bottom: 7px solid rgb(16 22 32 / 96%);
  }

  h3 {
    margin: 3px 0 5px;
    color: #fff;
    font-size: 0.94rem;
  }

  ul {
    display: grid;
    gap: 5px;
    margin: 0;
    padding-left: 16px;
  }

  li {
    color: #dce6f5;
    font-size: 0.76rem;
    line-height: 1.5;
  }
}

.popover-kicker {
  color: #8bd3dd;
  font-size: 0.7rem;
  font-weight: 600;
}

.popover-route {
  margin: 0 0 7px;
  color: #aab6c8;
  font-size: 0.68rem;
}

.popover-close {
  position: absolute;
  top: 5px;
  right: 6px;
  width: 22px;
  height: 22px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #aab6c8;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}

.step-rail {
  display: flex;
  gap: 6px;
  margin-top: 10px;
  padding: 2px 2px 8px;
  overflow-x: auto;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;

  &::-webkit-scrollbar {
    height: 6px;
  }

  &::-webkit-scrollbar-thumb {
    border-radius: 999px;
    background: #cbd5e1;
  }
}

.step-chip {
  display: flex;
  flex: none;
  gap: 7px;
  align-items: center;
  width: 188px;
  padding: 7px 9px;
  border: 1px solid #e2e6ed;
  border-radius: 9px;
  background: #fff;
  color: #4b5563;
  font: inherit;
  text-align: left;
  cursor: pointer;

  &:hover,
  &.is-selected {
    border-color: #b8cdf8;
    background: #f1f6ff;
  }
}

.steps-toggle {
  display: inline-flex;
  gap: 5px;
  align-items: center;
  margin-left: 6px;
  padding: 5px 10px;
  border: 1px solid #d7dbe2;
  border-radius: 9px;
  background: #fff;
  color: #5b6472;
  font: inherit;
  font-size: 0.76rem;
  cursor: pointer;

  span {
    min-width: 17px;
    padding: 1px 4px;
    border-radius: 999px;
    background: #eef2f7;
    color: #8a94a6;
    font-size: 0.68rem;
    text-align: center;
  }
}

.steps-drawer {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 20;
  display: flex;
  width: 252px;
  max-height: calc(100% - 16px);
  flex-direction: column;
  gap: 3px;
  padding: 8px;
  overflow-y: auto;
  border: 1px solid #e2e6ed;
  border-radius: 10px;
  background: rgb(255 255 255 / 97%);
  box-shadow: 0 10px 26px rgb(15 23 42 / 18%);
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;

  &::-webkit-scrollbar {
    width: 5px;
  }

  &::-webkit-scrollbar-thumb {
    border-radius: 999px;
    background: #cbd5e1;
  }
}



.route-node.is-group {
  width: 18px;
  height: 18px;
  border-width: 2.5px;
}

.group-popover {
  width: 276px;
}

.group-steps {
  display: grid;
  gap: 4px;
  margin-top: 6px;

  button {
    display: flex;
    gap: 7px;
    align-items: center;
    padding: 5px 7px;
    border: 1px solid rgb(255 255 255 / 14%);
    border-radius: 7px;
    background: rgb(255 255 255 / 6%);
    color: #e8eef7;
    font: inherit;
    font-size: 0.76rem;
    text-align: left;
    cursor: pointer;

    &:hover {
      background: rgb(255 255 255 / 13%);
    }

    b {
      color: #8bd3dd;
      font-size: 0.7rem;
    }
  }
}

.speedrun-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
  align-items: center;
  padding: 0;
  color: #7a828e;
  font-size: 0.7rem;

  b {
    color: #b7791f;
  }
}

.legend-station-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 4px;
  border-radius: 50%;
  background: #0891b2;
  vertical-align: middle;
}

.legend-line {
  display: inline-block;
  width: 20px;
  height: 0;
  margin-right: 4px;
  border-top: 3px solid #2563eb;
  vertical-align: middle;

  &.is-backtrack {
    border-top-color: #64748b;
  }
}

.legend-note {
  margin-left: auto;
}

.map-zoom {
  display: inline-flex;
  align-items: center;
  overflow: hidden;
  border: 1px solid #d7dbe2;
  border-radius: 7px;
  background: #fff;

  button {
    width: 24px;
    height: 22px;
    padding: 0;
    border: 0;
    background: transparent;
    color: #5b6472;
    font: inherit;
    font-size: 0.8rem;
    cursor: pointer;

    &:hover {
      background: #f1f5f9;
    }
  }

  .zoom-value {
    width: 42px;
    border-right: 1px solid #e2e6ed;
    border-left: 1px solid #e2e6ed;
    font-size: 0.68rem;
  }
}

.map-reset {
  padding: 2px 7px;
  border: 1px solid #d7dbe2;
  border-radius: 7px;
  background: #fff;
  color: #5b6472;
  font: inherit;
  font-size: 0.7rem;
  cursor: pointer;
}

.speedrun-side {
  display: flex;
  min-height: 0;
  flex-direction: column;
  overflow: hidden;
}

.route-summary {
  display: grid;
  gap: 2px;
  padding: 10px 12px;
  border: 1px solid #e4e7ed;
  border-radius: 10px;
  background: #f8fafc;

  strong {
    color: #1f2d3d;
    font-size: 0.86rem;
  }

  span,
  small {
    color: #7a828e;
    font-size: 0.72rem;
  }
}

.step-list {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  min-height: 0;
  padding-right: 4px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-thumb {
    border-radius: 999px;
    background: #cbd5e1;
  }
}

.step-row {
  display: flex;
  width: 100%;
  gap: 8px;
  align-items: center;
  padding: 6px 9px 6px 6px;
  border: 1px solid #e2e6ed;
  border-radius: 9px;
  background: #fff;
  color: #4b5563;
  font: inherit;
  font-size: 0.78rem;
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;

  &:hover {
    border-color: #c9d3e3;
    background: #f8fafc;
  }

  &.is-selected {
    border-color: #b8cdf8;
    background: #f1f6ff;
  }
}

.step-number {
  display: grid;
  flex: none;
  width: 19px;
  height: 19px;
  border-radius: 50%;
  background: #eef2f7;
  color: #64748b;
  font-size: 10px;
  font-weight: 700;
  place-items: center;

  .is-boss & {
    background: #fff1e8;
    color: #c2410c;
  }

  .is-guide & {
    background: #fff8e6;
    color: #b7791f;
  }

  .is-backtrack & {
    background: #eef2f7;
    color: #64748b;
  }
}

.step-copy {
  display: grid;
  gap: 1px;
  min-width: 0;

  strong {
    color: #1f2d3d;
    font-size: 0.75rem;
    font-weight: 500;
  }

  small {
    color: #8a94a6;
    font-size: 0.68rem;
  }
}

.step-detail {
  flex: none;
  padding: 11px 12px;
  border: 1px solid #dbe4f0;
  border-radius: 10px;
  background: #fbfdff;

  h3 {
    margin: 3px 0 5px;
    color: #1f2d3d;
    font-size: 0.92rem;
  }

  ul {
    display: grid;
    gap: 5px;
    margin: 0;
    padding-left: 16px;
  }

  li {
    color: #5b6472;
    font-size: 0.76rem;
    line-height: 1.55;
  }
}

.detail-kicker {
  color: #2563eb;
  font-size: 0.7rem;
  font-weight: 600;
}

.detail-route {
  margin: 0 0 7px;
  color: #8a94a6;
  font-size: 0.68rem;
}

.detail-note {
  margin: 8px 0 0;
  color: #9aa3b2;
  font-size: 0.68rem;
}

@media (max-width: 980px) {
  .speedrun-layout {
    grid-template-columns: 1fr;
  }

  .speedrun-layout {
    --map-h: auto;
  }

  .speedrun-side {
    height: auto;
    max-height: none;
  }

  .speedrun-map-stage {
    width: 100%;
    height: auto;
    aspect-ratio: 2562 / 1832;
  }

  .step-list {
    max-height: 260px;
  }
}
</style>
