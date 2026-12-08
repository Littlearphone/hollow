<script setup>
/**
 * 丝之歌真实地图
 *
 * 地图底图与点位数据来自：
 * https://github.com/betorzdev/pharloom-calculator （MIT License）
 * 底图由该项目的游戏地图瓦片合成；《丝之歌》及其地图版权归 Team Cherry 所有。
 */
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import mapImage from '@/assets/silksong-map.webp'
import { SILKSONG_CATEGORIES } from '@/data/silksongCategories.js'
import {
  SILKSONG_MAP_HEIGHT,
  SILKSONG_MAP_POINTS,
  SILKSONG_MAP_WIDTH,
} from '@/data/silksongMap.js'

const props = defineProps({
  items: {
    type: Array,
    default: () => [],
  },
})

const MIN_SCALE = 0.2
const MAX_SCALE = 6
const MAP_ASPECT = SILKSONG_MAP_WIDTH / SILKSONG_MAP_HEIGHT

const stageRef = ref()
const stageSize = reactive({ width: 0, height: 0 })
const mapBaseHeight = computed(() =>
  Math.min(stageSize.height, stageSize.width / MAP_ASPECT),
)
const mapBaseWidth = computed(() => mapBaseHeight.value * MAP_ASPECT)
const baseX = computed(() => Math.max(0, (stageSize.width - mapBaseWidth.value) / 2))
const baseY = computed(() => Math.max(0, (stageSize.height - mapBaseHeight.value) / 2))
const minScale = computed(() => {
  if (!stageSize.height || !mapBaseHeight.value) return 1
  const fitScale = Math.min(1, stageSize.height / mapBaseHeight.value)
  return Math.max(MIN_SCALE, fitScale * 0.9)
})
const canZoomIn = computed(() => scale.value < MAX_SCALE - 0.001)
const canZoomOut = computed(() => scale.value > minScale.value + 0.001)
const scale = ref(1)
const offset = reactive({ x: 0, y: 0 })
const dragging = ref(false)
const selectedKey = ref(null)
const selectedExchange = ref(null)
const imageLoaded = ref(false)

const activeKeys = ref(new Set(SILKSONG_CATEGORIES.map((category) => category.key)))
const hideAct3 = ref(false)
try {
  hideAct3.value = localStorage.getItem('hollow:silksong-hide-act3') === '1'
} catch {
  // 隐私模式下 localStorage 可能不可用
}

const availableItems = computed(() =>
  props.items.filter((item) => !hideAct3.value || item.act !== 3),
)

const pinnableItems = computed(() =>
  availableItems.value.filter(
    (item) => !item.mapUnavailable && SILKSONG_MAP_POINTS[item.cId],
  ),
)

const legendCategories = computed(() =>
  SILKSONG_CATEGORIES.map((category) => ({
    ...category,
    count: availableItems.value.filter((item) => item.category.key === category.key).length,
  })).filter((category) => category.count > 0),
)

const visibleItems = computed(() =>
  availableItems.value.filter(
    (item) =>
      !item.mapUnavailable &&
      activeKeys.value.has(item.category.key) &&
      SILKSONG_MAP_POINTS[item.cId],
  ),
)

const FIXED_ANCHORS = [
  { point: [607.9, 1355.4], radius: 20 }, // 骸底镇商人
  { point: [1096.1, 1124.7], radius: 30 }, // 钟心镇商人 / 任务板
  { point: [1518.6, 1040.4], radius: 12 }, // 灰沼酒馆：扩容袋3 + 中途酒馆盒子
  { point: [1591, 438.6], radius: 20 }, // 圣歌盟地商人 / 任务板
  { point: [1432, 1389], radius: 12 }, // 深坞熔炉之女：蜇刺碎片、熔岩钟、扩容匣1
  { point: [1366, 735], radius: 10 }, // 圣堡工厂：机轮刃与旁边三个点
  { point: [388, 796], radius: 18 }, // 蚀阶小偷：五个点
  { point: [2243, 468], radius: 18 }, // 跳蚤最终地：银针4、跳蚤卵、扩容袋4
  { point: [1433, 1185], radius: 10 }, // 灰沼商人：弧爪 + 碎面甲
]

const TOOL_UPGRADES = [
  {
    key: 'curvesickle',
    name: '曲镰 · 弧爪升级',
    point: [1816.2, 1308.4],
    header: '工具升级 · 不计入额外收集',
    description: '弧爪的升级形态，在另一处获取；已计入弧爪这一个工具，不额外计数。',
  },
  {
    key: 'clawmirrors',
    name: '双生爪镜 · 爪镜升级',
    point: [1494.8, 578.7],
    offsetX: 22,
    offsetY: 0,
    header: '工具升级 · 不计入额外收集',
    description: '爪镜的升级形态：第三幕在圣歌盟地接任务后击败boss获取；已计入爪镜，不额外计数。',
  },
]

const SILKSHOT_EXCHANGES = [
  {
    key: 'fay',
    name: '费耶山 · 山顶长椅旁工作台',
    point: [557.8, 222.7],
    description: '修复为原版丝弹：穿透射击，携带 8 发。三选一，只能获得这一种。',
  },
  {
    key: 'forge',
    name: '深坞 · 熔炉之女',
    point: [1424, 1379.6],
    description: '改造为炮弹丝弹：单发高速弹丸，携带 15 发。三选一，只能获得这一种。',
  },
  {
    key: 'architect',
    name: '圣堡工厂 · 第十二席建筑师',
    point: [1369.6, 722.5],
    description: '改造为三发丝弹：三连发，携带 12 发。三选一，只能获得这一种。',
  },
]

function fixedAnchorIndex(point) {
  return FIXED_ANCHORS.findIndex(
    (anchor) =>
      Math.hypot(anchor.point[0] - point[0], anchor.point[1] - point[1]) <= anchor.radius,
  )
}

const markerGroups = computed(() => {
  const groups = []
  for (const item of visibleItems.value) {
    const point = SILKSONG_MAP_POINTS[item.cId]
    const anchorIndex = fixedAnchorIndex(point)
    // 只有固定商贩/任务板锚点允许按小范围聚合；其它位置必须坐标完全相同。
    const key = anchorIndex >= 0
      ? `anchor:${anchorIndex}`
      : `point:${point[0].toFixed(1)},${point[1].toFixed(1)}:${item.scene}`
    let group = groups.find((entry) => entry.key === key)
    if (!group) {
      group = {
        key,
        point: anchorIndex >= 0 ? [...FIXED_ANCHORS[anchorIndex].point] : [...point],
        anchorIndex,
        items: [],
      }
      groups.push(group)
    }
    group.items.push(item)
  }

  const pointKeyCount = new Map()
  for (const group of groups) {
    if (group.anchorIndex >= 0) continue
    const key = `${group.point[0].toFixed(1)},${group.point[1].toFixed(1)}`
    pointKeyCount.set(key, (pointKeyCount.get(key) || 0) + 1)
  }
  const pointKeyIndex = new Map()
  for (const group of groups) {
    if (group.anchorIndex >= 0) {
      group.offsetX = 0
      group.offsetY = 0
      continue
    }
    const key = `${group.point[0].toFixed(1)},${group.point[1].toFixed(1)}`
    const count = pointKeyCount.get(key) || 1
    if (count < 2) {
      group.offsetX = 0
      group.offsetY = 0
      continue
    }
    const index = pointKeyIndex.get(key) || 0
    pointKeyIndex.set(key, index + 1)
    const angle = -Math.PI / 2 + (Math.PI * 2 * index) / count
    group.offsetX = Math.cos(angle) * 16
    group.offsetY = Math.sin(angle) * 16
  }
  return groups
})

const selectedGroup = computed(
  () => markerGroups.value.find((group) => group.key === selectedKey.value) || null,
)

const hiddenAll = computed(
  () => availableItems.value.length > 0 && visibleItems.value.length === 0,
)
const act3Count = computed(() => props.items.filter((item) => item.act === 3).length)
const bugCount = computed(
  () => availableItems.value.filter((item) => item.status === '疑似BUG').length,
)

const canvasStyle = computed(() => ({
  width: `${mapBaseWidth.value}px`,
  height: `${mapBaseHeight.value}px`,
  transform: `translate(${offset.x + baseX.value}px, ${offset.y + baseY.value}px) scale(${scale.value})`,
}))

const selectedBelow = computed(() => {
  if (!selectedGroup.value) return false
  const point = selectedGroup.value.point
  const y =
    baseY.value + offset.y + (point[1] / SILKSONG_MAP_HEIGHT) * mapBaseHeight.value * scale.value
  return y < stageSize.height / 2
})

const bubbleSide = computed(
  () =>
    Boolean(selectedGroup.value) &&
    (selectedGroup.value.items.some((item) => item.notes?.length) ||
      selectedGroup.value.items.length > 3),
)

const bubbleOnRight = computed(() => {
  if (!selectedGroup.value) return false
  const point = selectedGroup.value.point
  const x =
    baseX.value + offset.x + (point[0] / SILKSONG_MAP_WIDTH) * mapBaseWidth.value * scale.value
  return x + 36 + 300 <= stageSize.width - 8
})

const bubbleStyle = computed(() => {
  if (!selectedGroup.value) return {}
  const point = selectedGroup.value.point
  const width = Math.min(286, Math.max(220, stageSize.width - 20))
  const x =
    baseX.value + offset.x + (point[0] / SILKSONG_MAP_WIDTH) * mapBaseWidth.value * scale.value
  const y =
    baseY.value + offset.y + (point[1] / SILKSONG_MAP_HEIGHT) * mapBaseHeight.value * scale.value

  if (bubbleSide.value) {
    const cardWidth = 300
    const rawLeft = bubbleOnRight.value ? x + 36 : x - cardWidth - 36
    const left = Math.min(
      Math.max(rawLeft, 8),
      Math.max(8, stageSize.width - cardWidth - 8),
    )
    return { left: `${left}px`, top: `${y}px`, width: `${cardWidth}px` }
  }

  const half = width / 2
  const left = Math.min(
    Math.max(x, half + 8),
    Math.max(half + 8, stageSize.width - half - 8),
  )
  return {
    left: `${left}px`,
    top: `${y}px`,
    width: `${width}px`,
  }
})

watch(
  () => props.items,
  () => {
    selectedKey.value = null
    activeKeys.value = new Set(legendCategories.value.map((category) => category.key))
  },
)

let resizeObserver
let panState = null
let pointerMoved = false

onMounted(() => {
  updateStageSize()
  resizeObserver = new ResizeObserver(updateStageSize)
  resizeObserver.observe(stageRef.value)
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  window.removeEventListener('keydown', onKeydown)
})

function updateStageSize() {
  if (!stageRef.value) return
  const rect = stageRef.value.getBoundingClientRect()
  const firstMeasure = stageSize.width === 0
  stageSize.width = rect.width
  stageSize.height = rect.height
  if (scale.value < minScale.value) {
    scale.value = minScale.value
  }
  if (firstMeasure) {
    resetView()
  } else {
    clampOffsets()
  }
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

function clampOffsets() {
  const scaledWidth = mapBaseWidth.value * scale.value
  const scaledHeight = mapBaseHeight.value * scale.value
  const freeX = stageSize.width - scaledWidth
  const freeY = stageSize.height - scaledHeight
  // 允许整张地图被拖出视口；左右/上下都保留一屏的可拖范围。
  offset.x = clamp(
    offset.x,
    Math.min(0, freeX) - stageSize.width,
    Math.max(0, freeX) + stageSize.width,
  )
  offset.y = clamp(
    offset.y,
    Math.min(0, freeY) - stageSize.height,
    Math.max(0, freeY) + stageSize.height,
  )
}

function zoomAt(factor, clientX, clientY) {
  const stage = stageRef.value
  const rect = stage?.getBoundingClientRect()
  const canvas = stage?.querySelector('.map-canvas')
  const canvasRect = canvas?.getBoundingClientRect()
  if (!rect || !canvasRect) return
  const nextScale = clamp(scale.value * factor, minScale.value, MAX_SCALE)
  if (Math.abs(nextScale - scale.value) < 0.001) return
  const ratio = nextScale / scale.value
  const desiredLeft = clientX - (clientX - canvasRect.left) * ratio
  const desiredTop = clientY - (clientY - canvasRect.top) * ratio
  scale.value = nextScale
  offset.x = desiredLeft - rect.left - baseX.value
  offset.y = desiredTop - rect.top - baseY.value
  clampOffsets()
}

function zoomBy(factor) {
  const rect = stageRef.value?.getBoundingClientRect()
  if (!rect) return
  zoomAt(factor, rect.left + rect.width / 2, rect.top + rect.height / 2)
}

function resetView() {
  scale.value = 1
  offset.x = 0
  offset.y = 0
  clampOffsets()
}

function onWheel(event) {
  zoomAt(event.deltaY < 0 ? 1.2 : 1 / 1.2, event.clientX, event.clientY)
}

function onDoubleClick(event) {
  if (event.target.closest('.map-controls, .map-marker, .map-bubble, .map-empty')) return
  zoomAt(1.6, event.clientX, event.clientY)
}

function onPointerDown(event) {
  if (event.pointerType === 'mouse' && event.button !== 0) return
  if (event.target.closest('.map-marker, .map-bubble, .map-empty')) return
  panState = {
    pointerId: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    offsetX: offset.x,
    offsetY: offset.y,
  }
  pointerMoved = false
  dragging.value = true
  stageRef.value?.setPointerCapture(event.pointerId)
}

function onPointerMove(event) {
  if (!panState) return
  const dx = event.clientX - panState.x
  const dy = event.clientY - panState.y
  if (Math.abs(dx) + Math.abs(dy) > 4) pointerMoved = true
  offset.x = panState.offsetX + dx
  offset.y = panState.offsetY + dy
  clampOffsets()
}

function onPointerUp() {
  if (!panState) return
  try {
    stageRef.value?.releasePointerCapture(panState.pointerId)
  } catch {
    // 指针捕获可能已被浏览器释放
  }
  panState = null
  dragging.value = false
}

function onStageClick() {
  if (pointerMoved) {
    pointerMoved = false
    return
  }
  closeBubble()
}

function onKeydown(event) {
  if (event.key === 'Escape') closeBubble()
}

function exchangeStyle(exchange) {
  if (stageSize.width === 0) return { display: 'none' }
  const x =
    baseX.value +
    offset.x +
    (exchange.point[0] / SILKSONG_MAP_WIDTH) * mapBaseWidth.value * scale.value +
    (exchange.offsetX || 0)
  const y =
    baseY.value +
    offset.y +
    (exchange.point[1] / SILKSONG_MAP_HEIGHT) * mapBaseHeight.value * scale.value +
    (exchange.offsetY || 0)
  return { left: `${x}px`, top: `${y}px` }
}

function markerStyle(group) {
  if (stageSize.width === 0) return { display: 'none' }
  const x =
    baseX.value +
    offset.x +
    (group.point[0] / SILKSONG_MAP_WIDTH) * mapBaseWidth.value * scale.value +
    (group.offsetX || 0)
  const y =
    baseY.value +
    offset.y +
    (group.point[1] / SILKSONG_MAP_HEIGHT) * mapBaseHeight.value * scale.value +
    (group.offsetY || 0)
  return {
    left: `${x}px`,
    top: `${y}px`,
    background: markerBackground(group),
  }
}

function markerCategories(group) {
  const seen = new Set()
  const categories = []
  for (const item of group.items) {
    if (seen.has(item.category.key)) continue
    seen.add(item.category.key)
    categories.push(item.category)
  }
  return categories
}

function markerBackground(group) {
  const categories = markerCategories(group)
  if (categories.length === 1) return categories[0].color
  const step = 360 / categories.length
  const gap = 2
  const stops = []
  categories.forEach((category, index) => {
    const start = index * step
    const end = (index + 1) * step
    stops.push(`${category.color} ${start + gap / 2}deg ${end - gap / 2}deg`)
    stops.push(`#0b111b ${end - gap / 2}deg ${end + gap / 2}deg`)
  })
  return `conic-gradient(${stops.join(', ')})`
}

function groupLabel(group) {
  if (group.items.length === 1) {
    const item = group.items[0]
    const title = item.name || item.category.title
    return `${title}：${item.scene}，${item.status}`
  }
  const categories = markerCategories(group)
    .map((category) => category.title)
    .join('、')
  return `${group.items.length} 个未收集项目（${categories}）`
}

function selectGroup(group) {
  selectedKey.value = group.key
  selectedExchange.value = null
}

function closeBubble() {
  selectedKey.value = null
}

function selectExchange(exchange) {
  selectedKey.value = null
  selectedExchange.value = exchange
}

function toggleCategory(key) {
  const next = new Set(activeKeys.value)
  if (next.has(key)) next.delete(key)
  else next.add(key)
  activeKeys.value = next
  if (
    selectedKey.value &&
    !markerGroups.value.some((group) => group.key === selectedKey.value)
  ) {
    selectedKey.value = null
  }
}

const allHidden = computed(() => activeKeys.value.size === 0)

function showAll() {
  activeKeys.value = new Set(legendCategories.value.map((category) => category.key))
}

function hideAll() {
  activeKeys.value = new Set()
  selectedKey.value = null
  selectedExchange.value = null
}

function toggleAll() {
  if (allHidden.value) showAll()
  else hideAll()
}

function toggleAct3() {
  hideAct3.value = !hideAct3.value
  try {
    localStorage.setItem('hollow:silksong-hide-act3', hideAct3.value ? '1' : '0')
  } catch {
    // 忽略无法写入的隐私模式
  }
  if (
    selectedKey.value &&
    !markerGroups.value.some((group) => group.key === selectedKey.value)
  ) {
    selectedKey.value = null
  }
}

function statusClass(status) {
  if (status === '疑似BUG') return 'is-bug'
  if (status === '已完成') return 'is-done'
  return 'is-missing'
}
</script>

<template>
  <section class="map-panel">
    <div class="map-layout">
      <div class="map-main">
        <div
          ref="stageRef"
          class="map-stage"
          :class="{ 'is-dragging': dragging }"
          @pointerdown="onPointerDown"
          @pointermove="onPointerMove"
          @pointerup="onPointerUp"
          @pointercancel="onPointerUp"
          @wheel.prevent="onWheel"
          @dblclick="onDoubleClick"
          @click="onStageClick"
        >
          <div class="map-canvas" :style="canvasStyle">
            <img
              :src="mapImage"
              class="map-image"
              alt="丝之歌地图"
              draggable="false"
              @load="imageLoaded = true"
            />
          </div>

          <div v-if="!imageLoaded" class="map-loading">地图加载中…</div>

          <button
            v-for="group in markerGroups"
            :key="group.key"
            type="button"
            class="map-marker"
            :class="{
              'is-bug': group.items.some((item) => item.status === '疑似BUG'),
              'is-active': selectedKey === group.key,
              'is-group': group.items.length > 1,
              'is-multi': markerCategories(group).length > 1,
            }"
            :style="markerStyle(group)"
            :aria-label="groupLabel(group)"
            :title="groupLabel(group)"
            @pointerdown.stop
            @click.stop="selectGroup(group)"
          >
            <span class="marker-pin">
              {{ group.items.length > 1 ? group.items.length : group.items[0].category.glyph }}
            </span>
          </button>

          <template v-if="activeKeys.has('tool')">
            <button
              v-for="exchange in SILKSHOT_EXCHANGES"
              :key="exchange.key"
              type="button"
              class="map-marker map-marker--exchange"
              :style="exchangeStyle(exchange)"
              :title="`丝弹兑换点：${exchange.name}。${exchange.description}`"
              :aria-label="`丝弹兑换点：${exchange.name}。${exchange.description}`"
              @pointerdown.stop
              @click.stop="selectExchange(exchange)"
            >
              <span class="marker-pin">换</span>
            </button>
            <button
              v-for="upgrade in TOOL_UPGRADES"
              :key="upgrade.key"
              type="button"
              class="map-marker map-marker--upgrade"
              :style="exchangeStyle(upgrade)"
              :title="`${upgrade.name}。${upgrade.description}`"
              :aria-label="`${upgrade.name}。${upgrade.description}`"
              @pointerdown.stop
              @click.stop="selectExchange(upgrade)"
            >
              <span class="marker-pin">升</span>
            </button>
          </template>

          <div
            v-if="selectedExchange"
            class="exchange-card"
            @pointerdown.stop
            @click.stop
          >
            <button type="button" class="exchange-close" title="关闭" aria-label="关闭" @click="selectedExchange = null">
              ×
            </button>
            <strong>{{ selectedExchange.header || '丝弹兑换点 · 三选一' }}</strong>
            <h4>{{ selectedExchange.name }}</h4>
            <p>{{ selectedExchange.description }}</p>
          </div>
          <div
            v-if="selectedGroup"
            class="map-bubble"
            :class="{ 'is-below': selectedBelow, 'is-side': bubbleSide, 'is-left': bubbleSide && !bubbleOnRight }"
            :style="bubbleStyle"
            @pointerdown.stop
            @click.stop
          >
            <div class="bubble-head">
              <span
                class="bubble-glyph"
                :style="{ background: selectedGroup.items[0].category.color }"
              >
                {{
                  selectedGroup.items.length > 1
                    ? selectedGroup.items.length
                    : selectedGroup.items[0].category.glyph
                }}
              </span>
              <div class="bubble-title">
                <strong>
                  {{
                    selectedGroup.items.length > 1
                      ? `${selectedGroup.items.length} 个未收集项目`
                      : selectedGroup.items[0].name || selectedGroup.items[0].category.title
                  }}
                </strong>
                <span
                  v-if="selectedGroup.items.length === 1 && selectedGroup.items[0].status === '疑似BUG'"
                  class="bubble-status is-bug"
                >
                  疑似BUG
                </span>
                <span
                  v-if="selectedGroup.items.length === 1 && selectedGroup.items[0].act === 3"
                  class="act-tag"
                >第三幕</span>
              </div>
              <button type="button" class="bubble-close" aria-label="关闭" @click="closeBubble">
                <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                  <path
                    d="M3.2 3.2 12.8 12.8M12.8 3.2 3.2 12.8"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                  />
                </svg>
              </button>
            </div>

            <template v-if="selectedGroup.items.length === 1">
              <div v-if="selectedGroup.items[0].notes?.length" class="bubble-notes">
                <div
                  v-for="note in selectedGroup.items[0].notes"
                  :key="`${note.label}-${note.text}`"
                  class="bubble-note"
                >
                  <span class="bubble-note-label">{{ note.label }}</span>
                  <p class="bubble-note-text">{{ note.text }}</p>
                </div>
              </div>
              <p v-else class="bubble-scene">
                {{ selectedGroup.items[0].description || selectedGroup.items[0].scene }}
              </p>
            </template>

            <div v-else class="bubble-list">
              <div v-for="item in selectedGroup.items" :key="item.cId" class="bubble-item">
                <span class="bubble-glyph is-small" :style="{ background: item.category.color }">
                  {{ item.category.glyph }}
                </span>
                <div class="bubble-item-body">
                  <div class="bubble-item-title">
                    <strong>{{ item.name || item.category.title }}</strong>
                    <span
                      v-if="item.status === '疑似BUG'"
                      class="bubble-status is-bug"
                    >
                      疑似BUG
                    </span>
                    <span v-if="item.act === 3" class="act-tag">第三幕</span>
                  </div>
                  <div v-if="item.notes?.length" class="bubble-notes">
                    <div
                      v-for="note in item.notes"
                      :key="`${note.label}-${note.text}`"
                      class="bubble-note"
                    >
                      <span class="bubble-note-label">{{ note.label }}</span>
                      <p class="bubble-note-text">{{ note.text }}</p>
                    </div>
                  </div>
                  <p v-else class="bubble-scene">{{ item.description || item.scene }}</p>
                </div>
              </div>
            </div>
          </div>

          <div v-if="items.length === 0" class="map-empty">
            <span class="empty-check">✓</span>
            <strong>全部完成</strong>
            <p>当前存档没有需要在地图上寻找的收集品。</p>
          </div>
          <div v-else-if="hiddenAll" class="map-empty is-hint">
            <strong>图上暂时没有点位</strong>
            <p>你隐藏了所有类别，点击图例重新显示。</p>
          </div>

          <div class="map-hint">拖拽平移 · 滚轮 / 双击缩放</div>

          <div class="map-controls" @pointerdown.stop @click.stop @dblclick.stop>
            <button type="button" class="map-action" title="放大" aria-label="放大" :disabled="!canZoomIn" @click="zoomBy(1.3)">
              ＋
            </button>
            <button type="button" class="map-action" title="缩小" aria-label="缩小" :disabled="!canZoomOut" @click="zoomBy(1 / 1.3)">
              －
            </button>
            <button
              type="button"
              class="map-action map-action--icon map-action--reset"
              title="复位地图"
              aria-label="复位地图"
              @click="resetView"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path
                  d="M3 3v5h5M4.2 8.2A8.5 8.5 0 1 1 3.5 12"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              class="map-action map-action--eye"
              :title="allHidden ? '全部显示' : '全部隐藏'"
              :aria-label="allHidden ? '全部显示' : '全部隐藏'"
              :aria-pressed="!allHidden"
              @click="toggleAll"
            >
              <svg v-if="allHidden" viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                <path
                  d="M3 3l18 18M10.6 10.7a2 2 0 002.7 2.7M9.9 5.2A10.8 10.8 0 0112 5c6 0 9.5 7 9.5 7a17 17 0 01-3.2 4.1M6.2 6.3A17.6 17.6 0 002.5 12s3.5 7 9.5 7a10.7 10.7 0 004.2-.9"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <svg v-else viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                <path
                  d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7S2.5 12 2.5 12Z"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linejoin="round"
                />
                <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.7" />
              </svg>
            </button>
            <button
              v-if="act3Count"
              type="button"
              class="map-action map-action--act3"
              :class="{ 'is-on': hideAct3 }"
              :aria-pressed="hideAct3"
              :title="hideAct3 ? '显示第三幕内容' : '隐藏第三幕内容'"
              @click="toggleAct3"
            >
              {{ hideAct3 ? '显示第三幕' : '隐藏第三幕' }}
            </button>
          </div>
        </div>
      </div>

      <aside class="map-side">
        <div class="map-side-head">
          <strong>未收集 <b>{{ pinnableItems.length }}</b></strong>
          <span v-if="hideAct3 && act3Count" class="act3-note">已隐藏第三幕 {{ act3Count }} 个</span>
          <span v-if="bugCount">{{ bugCount }} 个疑似BUG</span>
          <span>点击图钉查看说明</span>
        </div>

        <div v-if="legendCategories.length" class="map-side-list">
          <button
            v-for="category in legendCategories"
            :key="category.key"
            type="button"
            class="legend-chip"
            :class="{ 'is-off': !activeKeys.has(category.key) }"
            :aria-pressed="activeKeys.has(category.key)"
            @click="toggleCategory(category.key)"
          >
            <span class="legend-dot" :style="{ background: category.color }">
              {{ category.glyph }}
            </span>
            <span class="legend-title">{{ category.title }}</span>
            <b>{{ category.count }}</b>
          </button>
        </div>
      </aside>
    </div>
  </section>
</template>

<style scoped lang="scss">
.map-panel {
  margin-top: 6px;
  min-height: 0;
}

.map-layout {
  --map-h: min(calc(100vh - 200px), calc((100vw - 232px) * 0.715));
  display: flex;
  gap: 16px;
  align-items: stretch;
}

.map-main {
  flex: 1;
  min-width: 0;
}

.map-side {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 8px;
  width: 176px;
  height: var(--map-h);
  min-height: 0;
  padding-top: 2px;
  overflow: hidden;
  box-sizing: border-box;
}

.map-side-head {
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 0 2px 2px;

  strong {
    color: #1f2d3d;
    font-size: 0.9rem;

    b {
      color: royalblue;
    }
  }

  span {
    color: #8a94a6;
    font-size: 0.72rem;
  }
}

.map-side-list {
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

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    border-radius: 999px;
    background: #cbd5e1;
  }

  &::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }
}


.map-side-note {
  margin: 4px 2px 0;
  color: #8a94a6;
  font-size: 0.7rem;
  line-height: 1.6;
}

.map-controls {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 9;
  display: flex;
  gap: 5px;
  padding: 4px;
  border-radius: 12px;
  background: rgb(10 16 26 / 55%);
  backdrop-filter: blur(8px);
}

.map-action {
  display: inline-grid;
  min-width: 34px;
  height: 34px;
  padding: 0 10px;
  border: 1px solid #d7dbe2;
  border-radius: 9px;
  background: #fff;
  color: #4b5563;
  font: inherit;
  font-size: 0.95rem;
  line-height: 1;
  cursor: pointer;
  place-items: center;
  transition:
    border-color 0.15s ease,
    color 0.15s ease,
    background-color 0.15s ease;

  &:hover {
    border-color: royalblue;
    background: #f5f8ff;
    color: royalblue;
  }

  &:active {
    transform: translateY(1px);
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  &:disabled:hover {
    border-color: #d7dbe2;
    background: #fff;
    color: #4b5563;
  }

  &--reset {
    width: 32px;
    min-width: 32px;
    padding: 0;
  }

  &--icon svg {
    display: block;
  }
}

.map-stage {
  position: relative;
  width: 100%;
  height: var(--map-h);
  overflow: hidden;
  border-radius: 14px;
  background:
    radial-gradient(ellipse at 50% 45%, #1a2636 0%, #0b111b 58%, #070a10 100%);
  box-shadow:
    inset 0 0 70px rgb(0 0 0 / 55%),
    0 10px 30px rgb(17 24 39 / 16%);
  cursor: grab;
  touch-action: none;
  user-select: none;

  &.is-dragging {
    cursor: grabbing;
  }
}

.map-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  aspect-ratio: 2562 / 1832;
  transform-origin: 0 0;
  will-change: transform;

  .map-image {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: fill;
    pointer-events: none;
    user-select: none;
    filter: brightness(1.3) saturate(1.12);
  }
}

.map-marker {
  position: absolute;
  z-index: 3;
  display: grid;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 2px solid rgb(255 255 255 / 90%);
  border-radius: 50%;
  color: #fff;
  font: 700 12px/1 "Microsoft YaHei UI", sans-serif;
  place-items: center;
  cursor: pointer;
  transform: translate(-50%, -50%);
  box-shadow:
    0 3px 10px rgb(0 0 0 / 50%),
    0 0 0 1px rgb(0 0 0 / 25%);
  transition:
    box-shadow 0.15s ease,
    border-color 0.15s ease,
    filter 0.15s ease;

  &:hover {
    z-index: 7;
    filter: brightness(1.08);
    box-shadow:
      0 0 0 5px rgb(255 255 255 / 18%),
      0 4px 14px rgb(0 0 0 / 55%);
  }

  &:focus-visible {
    z-index: 7;
    outline: 2px solid #fff;
    outline-offset: 3px;
  }

  &.is-active {
    z-index: 8;
    box-shadow:
      0 0 0 6px rgb(255 255 255 / 22%),
      0 4px 14px rgb(0 0 0 / 60%);
  }

  &.is-bug {
    border-color: #ffd43b;
    box-shadow:
      0 0 0 3px rgb(245 159 0 / 35%),
      0 3px 10px rgb(0 0 0 / 50%);
  }

  &.is-multi::before {
    position: absolute;
    inset: 5px;
    border-radius: 50%;
    background: #101824;
    content: "";
  }

  &.is-group .marker-pin {
    font-size: 10px;
  }
}

.marker-pin {
  position: relative;
  z-index: 1;
  pointer-events: none;
}

.map-marker--exchange {
  width: 22px;
  height: 22px;
  border: 2px dashed #0b7285;
  background: #f8fdfd;
  color: #0b7285;
  font-size: 10px;
  font-weight: 700;
  z-index: 4;
}

.map-marker--upgrade {
  width: 22px;
  height: 22px;
  border: 2px dashed #b7791f;
  background: #fffaf2;
  color: #b7791f;
  font-size: 10px;
  font-weight: 700;
  z-index: 4;
}

.exchange-card {
  position: absolute;
  bottom: 14px;
  left: 14px;
  z-index: 15;
  width: 285px;
  padding: 12px 30px 12px 14px;
  border: 1px solid #d7e3e6;
  border-radius: 12px;
  background: rgb(255 255 255 / 97%);
  box-shadow: 0 10px 26px rgb(15 23 42 / 18%);
  color: #334155;

  strong {
    color: #0b7285;
    font-size: 0.72rem;
  }

  h4 {
    margin: 4px 0 5px;
    font-size: 0.84rem;
  }

  p {
    margin: 0;
    color: #5b6472;
    font-size: 0.74rem;
    line-height: 1.5;
  }
}

.exchange-close {
  position: absolute;
  top: 5px;
  right: 6px;
  width: 22px;
  height: 22px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #64748b;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}

.map-bubble {
  position: absolute;
  z-index: 20;
  width: max-content;
  min-width: 230px;
  max-width: 320px;
  box-sizing: border-box;
  padding: 12px 14px;
  border: 1px solid rgb(255 255 255 / 16%);
  border-radius: 12px;
  background: rgb(16 22 32 / 96%);
  color: #e8eef7;
  box-shadow: 0 14px 40px rgb(0 0 0 / 45%);
  transform: translate(-50%, calc(-100% - 16px));
  backdrop-filter: blur(10px);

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

  &.is-below {
    transform: translate(-50%, 16px);

    &::after {
      top: -7px;
      bottom: auto;
      border-top: 0;
      border-bottom: 7px solid rgb(16 22 32 / 96%);
    }
  }

  &.is-side {
    transform: translate(0, -50%);

    &::after {
      top: 50%;
      bottom: auto;
      left: -7px;
      border: 7px solid transparent;
      border-right: 7px solid rgb(16 22 32 / 96%);
      border-left: 0;
      filter: drop-shadow(0 0 2px rgb(255 255 255 / 42%));
      transform: translateY(-50%);
    }

    &.is-left::after {
      right: -7px;
      left: auto;
      border-right: 0;
      border-left: 7px solid rgb(16 22 32 / 96%);
      filter: drop-shadow(0 0 2px rgb(255 255 255 / 42%));
    }
  }
}

.bubble-head {
  display: flex;
  gap: 9px;
  align-items: center;
  padding-right: 26px;
}

.bubble-glyph {
  display: grid;
  flex: none;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  place-items: center;

  &.is-small {
    width: 20px;
    height: 20px;
    margin-top: 1px;
    font-size: 10px;
  }
}

.bubble-title {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;

  strong {
    color: #fff;
    font-size: 0.9rem;
  }
}

.bubble-status {
  font-size: 0.74rem;

  &.is-done {
    color: #69db7c;
  }

  &.is-missing {
    color: #ff8787;
  }

  &.is-bug {
    color: #ffd43b;
  }
}

.bubble-close {
  position: absolute;
  top: 8px;
  right: 8px;
  display: grid;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #aab6c8;
  line-height: 1;
  cursor: pointer;
  place-items: center;

  svg {
    display: block;
  }

  &:hover {
    background: rgb(255 255 255 / 10%);
    color: #fff;
  }
}

.bubble-scene {
  margin: 9px 0 0;
  color: #dce6f5;
  font-size: 0.84rem;
  line-height: 1.55;
}


.bubble-notes {
  display: grid;
  gap: 5px;
  margin-top: 8px;
}

.bubble-note {
  display: grid;
  grid-template-columns: 58px 1fr;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 8px;
  background: rgb(255 255 255 / 6%);
}

.bubble-note-label {
  color: #8bd3dd;
  font-size: 0.72rem;
  font-weight: 600;
  white-space: nowrap;
}

.bubble-note-text {
  margin: 0;
  color: #dce6f5;
  font-size: 0.8rem;
  line-height: 1.5;
}

.bubble-list {
  margin-top: 8px;
}

.bubble-item {
  display: flex;
  gap: 8px;
  padding: 9px 0;
  border-top: 1px solid rgb(255 255 255 / 10%);

  &:first-child {
    padding-top: 4px;
    border-top: none;
  }

  &:last-child {
    padding-bottom: 2px;
  }
}

.bubble-item-body {
  min-width: 0;

  .bubble-scene {
    margin-top: 3px;
    font-size: 0.8rem;
  }
}

.bubble-item-title {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 7px;
  align-items: center;

  strong {
    color: #fff;
    font-size: 0.82rem;
  }

  .bubble-status {
    font-size: 0.7rem;
  }
}

.map-empty {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 20px;
  background: radial-gradient(circle at center, rgb(9 13 20 / 55%), transparent 70%);
  color: #e8eef7;
  text-align: center;
  pointer-events: none;

  .empty-check {
    display: grid;
    width: 48px;
    height: 48px;
    margin-bottom: 4px;
    border: 1px solid rgb(105 219 124 / 40%);
    border-radius: 50%;
    background: rgb(103 194 58 / 15%);
    color: #69db7c;
    font-size: 1.5rem;
    place-items: center;
  }

  strong {
    font-size: 1rem;
  }

  p {
    margin: 2px 0 0;
    color: #aab6c8;
    font-size: 0.82rem;
  }

  &.is-hint strong {
    font-size: 0.95rem;
  }
}

.map-hint {
  position: absolute;
  right: 12px;
  bottom: 10px;
  color: rgb(255 255 255 / 42%);
  font-size: 0.7rem;
  pointer-events: none;
}

.map-loading {
  position: absolute;
  inset: 0;
  display: grid;
  color: rgb(220 230 245 / 65%);
  font-size: 0.82rem;
  place-items: center;
  pointer-events: none;
}

.legend-chip {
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
    background-color 0.15s ease,
    opacity 0.15s ease;

  &:hover {
    border-color: #c9d3e3;
    background: #f8fafc;
  }

  &.is-off {
    opacity: 0.45;
    filter: grayscale(0.7);
  }

  b {
    margin-left: auto;
    color: #8a94a6;
    font-size: 0.72rem;
    font-weight: 600;
  }
}

.legend-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.legend-dot {
  display: grid;
  flex: none;
  width: 19px;
  height: 19px;
  border-radius: 50%;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  place-items: center;
}

.legend-action {
  flex: 1;
  padding: 6px 8px;
  border: 1px solid #e2e6ed;
  border-radius: 9px;
  background: #fff;
  color: #5b6472;
  font: inherit;
  font-size: 0.76rem;
  text-align: center;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease,
    color 0.15s ease;

  &:hover {
    border-color: #c9d3e3;
    background: #f8fafc;
    color: royalblue;
  }
}


.map-action--act3 {
  min-width: 76px;
  font-size: 0.78rem;

  &.is-on {
    border-color: #b8cdf8;
    background: #eff6ff;
    color: #2563eb;
  }
}

.map-action--eye {
  display: grid;
  width: 32px;
  min-width: 32px;
  padding: 0;
  color: #5b6472;
  place-items: center;

  &:hover {
    color: #2563eb;
  }
}

.act-tag {
  display: inline-flex;
  flex: none;
  gap: 3px;
  align-items: center;
  align-self: flex-start;
  width: fit-content;
  padding: 1px 6px;
  border-radius: 999px;
  background: #fff3e0;
  color: #b45309;
  font-size: 0.64rem;
  font-weight: 600;
  line-height: 1.5;
  white-space: nowrap;

  &::before {
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: currentColor;
    content: "";
  }
}

.map-bubble .act-tag {
  align-self: flex-start;
  background: rgb(255 179 71 / 14%);
  color: #ffd8a8;
}

.act3-note {
  color: #b45309;
  font-size: 0.72rem;
}

@media (max-width: 700px) {
  .map-stage {
    border-radius: 10px;
  }

  .map-marker {
    width: 22px;
    height: 22px;
    border-width: 1.5px;
    font-size: 10px;
  }

  .map-layout {
    flex-direction: column;
    gap: 10px;
  }

  .map-main {
    width: 100%;
  }

  .map-stage {
    width: 100%;
    max-width: 100%;
    height: auto;
    aspect-ratio: 2562 / 1832;
  }

  .map-side {
    width: 100%;
    height: auto;
    padding-top: 0;
    overflow: visible;
  }

  .map-side-list {
    flex-direction: row;
    flex-wrap: wrap;
    padding-right: 0;
    overflow: visible;
  }

  .legend-chip {
    width: auto;
  }

  .legend-title {
    flex: none;
  }


  .map-side-note {
    margin-top: 0;
  }
}
</style>
