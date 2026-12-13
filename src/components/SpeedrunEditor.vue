<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import mapImage from '@/assets/silksong-map.webp'
import {
  SILKSONG_MAP_HEIGHT,
  SILKSONG_MAP_WIDTH,
} from '@/data/silksongMap.js'
import {
  SPEEDRUN_ROUTES,
  SPEEDRUN_STEPS,
} from '@/data/speedrunRoutes.js'
import defaultEditorData from '@/data/speedrunEditorData.json'

const selectedRouteIds = ref(['mist'])
const selectedStepId = ref(null)
const activeGroupId = ref(null)
const selectedSegmentKey = ref(null)

const editorData = ref(JSON.parse(JSON.stringify(defaultEditorData)))
const editMode = ref(false)
const editTool = ref('point')
const editorLoaded = ref(false)
const saveState = ref('')
const drawSaved = saveState
const isDev = import.meta.env.DEV
const drawPoints = ref([])
const dragIndex = ref(-1)
const selectedDrawIndex = ref(-1)
const draftStepId = ref(null)
const draggedStepId = ref(null)
const dragOverStepId = ref(null)
const STEP_COLOR_PRESETS = [
  { label: '起点', color: '#2563eb' },
  { label: 'Boss', color: '#c2410c' },
  { label: '休整', color: '#64748b' },
  { label: '关键', color: '#b7791f' },
  { label: '能力', color: '#7c3aed' },

  { label: '终点', color: '#be123c' },
]
const history = ref([])
const historyIndex = ref(-1)
const groupSelect = ref('')
const contextMenu = ref(null)
let panMoved = false
let clickInsertTimer = null
let suppressLineClick = false
let suppressNodeClick = false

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
const MAX_SCALE = 8
let panState = null

const MAP_ASPECT = SILKSONG_MAP_WIDTH / SILKSONG_MAP_HEIGHT
const canvasHeight = computed(() => stageSize.width / MAP_ASPECT)
const strokeFactor = computed(() => SILKSONG_MAP_WIDTH / Math.max(1, stageSize.width) / scale.value)

const canvasStyle = computed(() => ({
  width: `${stageSize.width}px`,
  height: `${canvasHeight.value}px`,
  transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale.value})`,
}))

function onPanDown(event) {
  if (event.pointerType === 'mouse' && event.button !== 0) return
  if (event.target.closest('.point-editor, .map-legend, .route-popover')) return

  if (editMode.value) {
    const point = eventToMap(event)
    const pointer = screenXY(point)

    let nodeHit = null
    let nodeDistance = Infinity
    for (const node of displayNodes.value) {
      const screen = screenXY(node.point)
      const distance = Math.hypot(screen.x - pointer.x, screen.y - pointer.y)
      if (distance < nodeDistance) {
        nodeDistance = distance
        nodeHit = node
      }
    }

    let handleIndex = -1
    let handleDistance = Infinity
    drawPoints.value.forEach((entry, index) => {
      const screen = screenXY(entry)
      const distance = Math.hypot(screen.x - pointer.x, screen.y - pointer.y)
      if (distance < handleDistance) {
        handleDistance = distance
        handleIndex = index
      }
    })

    if (nodeHit && nodeDistance <= 16 && nodeDistance <= handleDistance) {
      startNodeDrag(nodeHit, event)
      return
    }
    if (handleDistance <= 8) {
      startDrag(handleIndex, event)
      return
    }

    const hit = nearestScreenPath(event)
    console.log('hit', hit?.distance)
    if (hit && hit.distance < 14) {
      startLineDrag(event, hit)
      return
    }
  }

  panState = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y }
  panMoved = false
  event.currentTarget.setPointerCapture?.(event.pointerId)
}

function onPanMove(event) {
  if (!panState) return
  offset.x = panState.ox + event.clientX - panState.x
  offset.y = panState.oy + event.clientY - panState.y
  if (Math.hypot(event.clientX - panState.x, event.clientY - panState.y) > 3) panMoved = true
}

function onPanUp() {
  panState = null
}

function eventToMap(event) {
  const rect = stageRef.value.getBoundingClientRect()
  const x = (event.clientX - rect.left - offset.x) / (scale.value * stageSize.width) * SILKSONG_MAP_WIDTH
  const y = (event.clientY - rect.top - offset.y) / (scale.value * canvasHeight.value) * SILKSONG_MAP_HEIGHT
  return [Math.max(0, Math.min(SILKSONG_MAP_WIDTH, x)), Math.max(0, Math.min(SILKSONG_MAP_HEIGHT, y))]
}

function onStageClick() {
  panMoved = false
}

function insertPathAt(point) {
  if (drawPoints.value.length < 2) {
    drawPoints.value.push(point.map((value) => +value.toFixed(1)))
    return drawPoints.value.length - 1
  }
  const distanceTo = (a, b, pnt) => {
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const length = dx * dx + dy * dy || 1
    const t = Math.max(0, Math.min(1, ((pnt[0] - a[0]) * dx + (pnt[1] - a[1]) * dy) / length))
    return { t, distance: Math.hypot(pnt[0] - (a[0] + dx * t), pnt[1] - (a[1] + dy * t)) }
  }
  let best = null
  for (let i = 0; i < drawPoints.value.length - 1; i++) {
    const candidate = distanceTo(drawPoints.value[i], drawPoints.value[i + 1], point)
    if (!best || candidate.distance < best.distance) best = { ...candidate, index: i }
  }
  if (!best) return -1
  const [ax, ay] = drawPoints.value[best.index]
  const [bx, by] = drawPoints.value[best.index + 1]
  const inserted = [
    +(ax + (bx - ax) * best.t).toFixed(1),
    +(ay + (by - ay) * best.t).toFixed(1),
  ]
  drawPoints.value.splice(best.index + 1, 0, inserted)
  return best.index + 1
}

function addStepAt(point) {
  if (!editorRoute.value) return
  const steps = editorRoute.value.steps
  let nearest = 0
  let best = Infinity
  steps.forEach((step, index) => {
    const distance = Math.hypot(step.point[0] - point[0], step.point[1] - point[1])
    if (distance < best) { best = distance; nearest = index }
  })
  const step = {
    id: `step-${Date.now()}`,
    title: '新步骤',
    area: '',
    type: 'area',
    point: point.map((value) => +value.toFixed(1)),
    tips: [],
    color: '#2563eb',
  }
  steps.splice(nearest + 1, 0, step)
  selectedStepId.value = step.id
  draftStepId.value = step.id
  selectedSegmentKey.value = null
  activeGroupId.value = null
  pushHistory()
}

function deleteSelectedStep() {
  if (!editorRoute.value || !selectedStep.value) return
  const step = selectedStep.value
  editorRoute.value.steps = editorRoute.value.steps.filter((item) => item.id !== step.id)
  editorRoute.value.groups = editorRoute.value.groups
    .map((group) => ({ ...group, members: group.members.filter((id) => id !== step.id) }))
    .filter((group) => group.members.length > 1)
  const index = drawPoints.value.findIndex((point) => Math.hypot(point[0] - step.point[0], point[1] - step.point[1]) < 4)
  if (index >= 0) drawPoints.value.splice(index, 1)
  selectedStepId.value = null
  pushHistory()
}

function beginMapDraw(event) {
  const start = eventToMap(event)
  const startX = event.clientX
  const startY = event.clientY
  let started = false
  const move = (moveEvent) => {
    if (started) return
    if (Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY) < 8) return
    const point = eventToMap(moveEvent)
    if (Math.hypot(point[0] - start[0], point[1] - start[1]) < 5) return
    started = true
    suppressLineClick = true
    startLineDrag(moveEvent)
  }
  const up = () => {
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
}

function nearestScreenPath(event) {
  const rect = stageRef.value?.getBoundingClientRect()
  if (!rect || drawPoints.value.length < 2) return null
  const pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top }
  let best = null
  for (let i = 0; i < drawPoints.value.length - 1; i++) {
    const a = screenXY(drawPoints.value[i])
    const b = screenXY(drawPoints.value[i + 1])
    const dx = b.x - a.x
    const dy = b.y - a.y
    const l2 = dx * dx + dy * dy || 1
    const t = Math.max(0, Math.min(1, ((pointer.x - a.x) * dx + (pointer.y - a.y) * dy) / l2))
    const x = a.x + dx * t
    const y = a.y + dy * t
    const distance = Math.hypot(pointer.x - x, pointer.y - y)
    if (!best || distance < best.distance) best = { index: i, t, distance }
  }
  return best
}

function startLineDrag(event, hit = null) {
  if (!editMode.value) return
  if (event.type === 'pointerdown' && event.button !== 0) return
  event.preventDefault()
  event.stopPropagation()
  const point = eventToMap(event)
  const info = hit || nearestPathInfo(point)
  if (!info) return
  const a = drawPoints.value[info.index]
  const b = drawPoints.value[info.index + 1]
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const length = dx * dx + dy * dy || 1
  const t = hit ? hit.t : Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dy) / length))
  const inserted = [+(a[0] + dx * t).toFixed(1), +(a[1] + dy * t).toFixed(1)]
  const existing = drawPoints.value.findIndex((entry) => Math.hypot(entry[0] - inserted[0], entry[1] - inserted[1]) < 2.5)
  if (existing >= 0) {
    startDrag(existing, event)
    return
  }
  drawPoints.value.splice(info.index + 1, 0, inserted)
  selectedDrawIndex.value = info.index + 1
  startDrag(info.index + 1, event)
}

function insertPathPoint(event) {
  if (!editMode.value) return
  event.stopPropagation()
  const point = eventToMap(event)
  const distanceTo = (a, b, pnt) => {
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const length = dx * dx + dy * dy || 1
    const t = Math.max(0, Math.min(1, ((pnt[0] - a[0]) * dx + (pnt[1] - a[1]) * dy) / length))
    return { t, distance: Math.hypot(pnt[0] - (a[0] + dx * t), pnt[1] - (a[1] + dy * t)) }
  }
  let best = null
  for (let i = 0; i < drawPoints.value.length - 1; i++) {
    const candidate = distanceTo(drawPoints.value[i], drawPoints.value[i + 1], point)
    if (!best || candidate.distance < best.distance) best = { ...candidate, index: i }
  }
  const threshold = 18 / (scale.value * Math.max(1, stageSize.width) / SILKSONG_MAP_WIDTH)
  if (!best || best.distance > threshold) return
  const index = insertPathAt(point)
  selectedDrawIndex.value = index
  drawSaved.value = ''
  pushHistory()
}

function deleteDrawPoint() {
  if (selectedDrawIndex.value < 0) return
  drawPoints.value.splice(selectedDrawIndex.value, 1)
  selectedDrawIndex.value = -1
  drawSaved.value = ''
}

function onEditorKey(event) {
  const target = event.target
  const typing = target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  const mod = event.ctrlKey || event.metaKey
  const key = String(event.key || '').toLowerCase()
  const code = String(event.code || '')
  if (mod && key === 's') {
    if (editMode.value) {
      event.preventDefault()
      saveDraw()
    }
    return
  }
  if (!editMode.value) return
  if (event.key === 'Escape') {
    closePointEditor()
    contextMenu.value = null
    return
  }
  if (event.altKey && !mod && (key === 'y' || code === 'KeyY')) {
    event.preventDefault()
    redoHistory()
    return
  }
  if (typing) return
  if (event.altKey && event.key === 'ArrowLeft') {
    event.preventDefault()
    undoHistory()
    return
  }
  if (event.altKey && event.key === 'ArrowRight') {
    event.preventDefault()
    redoHistory()
    return
  }
  if (mod && (key === 'z' || code === 'KeyZ')) {
    event.preventDefault()
    if (event.shiftKey) redoHistory()
    else undoHistory()
    return
  }
  if (event.key === 'Delete' || event.key === 'Backspace') {
    if (selectedDrawIndex.value >= 0) {
      event.preventDefault()
      deleteDrawPoint()
    }
  }
}

function onEditorKeyUp(event) {
  if (!editMode.value) return
  const mod = event.ctrlKey || event.metaKey
  const key = String(event.key || '').toLowerCase()
  const code = String(event.code || '')
  if (mod && !event.shiftKey && (key === 'y' || code === 'KeyY')) {
    event.preventDefault()
    redoHistory()
  }
}

function startDrag(index, event) {
  if (event.button !== 0) return
  event.stopPropagation()
  selectedDrawIndex.value = index
  dragIndex.value = index
  const move = (moveEvent) => {
    if (dragIndex.value < 0) return
    drawPoints.value[dragIndex.value] = eventToMap(moveEvent).map((value) => +value.toFixed(1))
  }
  const up = () => {
    dragIndex.value = -1
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
    pushHistory()
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
  drawSaved.value = ''
}

function undoDraw() {
  drawPoints.value.pop()
  drawSaved.value = ''
}

function clearDraw() {
  drawPoints.value = []
  drawSaved.value = ''
}

function routeDraftPoints() {
  const route = primaryRoute.value
  if (!route) return []
  const points = []
  for (const segment of route.segments) {
    const from = SPEEDRUN_STEPS[segment.from]
    const to = SPEEDRUN_STEPS[segment.to]
    points.push([...from.point])
    for (const point of segment.via || []) points.push([...point])
    points.push([...to.point])
  }
  const clean = []
  for (const point of points) {
    const last = clean[clean.length - 1]
    if (!last || Math.hypot(point[0] - last[0], point[1] - last[1]) > 4) clean.push(point)
  }
  return clean
}

function routeSnapshot() {
  if (!editorRoute.value) return ''
  return JSON.stringify({ steps: editorRoute.value.steps, groups: editorRoute.value.groups, path: drawPoints.value })
}

function resetHistory() {
  history.value = [routeSnapshot()]
  historyIndex.value = 0
}

function pushHistory() {
  if (!editorRoute.value) return
  const snapshot = routeSnapshot()
  if (history.value[historyIndex.value] === snapshot) return
  history.value = history.value.slice(0, historyIndex.value + 1)
  history.value.push(snapshot)
  if (history.value.length > 100) history.value.shift()
  historyIndex.value = history.value.length - 1
}

function applyHistory(index) {
  if (index < 0 || index >= history.value.length) return
  historyIndex.value = index
  const data = JSON.parse(history.value[index])
  editorRoute.value.steps = data.steps
  editorRoute.value.groups = data.groups
  drawPoints.value = data.path.map((point) => [...point])
  selectedStepId.value = null
  selectedDrawIndex.value = -1
}

function undoHistory() {
  if (historyIndex.value > 0) applyHistory(historyIndex.value - 1)
}

function redoHistory() {
  if (historyIndex.value < history.value.length - 1) applyHistory(historyIndex.value + 1)
}

function toggleEdit() {
  if (!editMode.value && drawPoints.value.length === 0) {
    drawPoints.value = routeDraftPoints().map((point) => [+point[0].toFixed(1), +point[1].toFixed(1)])
  }
  editMode.value = !editMode.value
}

const stepGroup = computed(() => {
  if (!selectedStep.value || !editorRoute.value) return null
  return editorRoute.value.groups.find((group) => group.members.includes(selectedStep.value.id)) || null
})

const availableGroups = computed(() =>
  (editorRoute.value?.groups || []).filter((group) => !group.members.includes(selectedStepId.value)),
)

function applyStepColor(color) {
  if (!selectedStep.value) return
  selectedStep.value.color = color
  pushHistory()
}

const tipsText = computed({
  get: () => selectedStep.value?.tips?.join('\n') || '',
  set: (value) => {
    if (selectedStep.value) selectedStep.value.tips = value.split('\n')
  },
})

function setTips(event) {
  if (!selectedStep.value) return
  selectedStep.value.tips = event.target.value.split('\n').map((line) => line.trim()).filter(Boolean)
}

function addToGroup(groupId) {
  const group = editorRoute.value?.groups.find((item) => item.id === groupId)
  if (!group || !selectedStep.value) return
  group.members.push(selectedStep.value.id)
  groupSelect.value = ''
  pushHistory()
}

function removeFromGroup() {
  const group = stepGroup.value
  if (!group || !selectedStep.value) return
  group.members = group.members.filter((id) => id !== selectedStep.value.id)
  if (group.members.length < 2) {
    editorRoute.value.groups = editorRoute.value.groups.filter((item) => item.id !== group.id)
  }
  pushHistory()
}

function createGroup() {
  if (!selectedStep.value || !editorRoute.value) return
  const id = `group-${Date.now()}`
  editorRoute.value.groups.push({
    id,
    title: '聚合点',
    point: [...selectedStep.value.point],
    members: [selectedStep.value.id],
    color: '#334155',
  })
  groupSelect.value = id
  pushHistory()
}

function saveDraw() {
  const route = editorRoute.value
  if (!route) return
  route.path = drawPoints.value.map((point) => [...point])
  if (!import.meta.env.DEV) {
    saveState.value = '生产态只读'
    return
  }
  fetch(`${import.meta.env.BASE_URL}api/speedrun-route`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(editorData.value),
  })
    .then((response) => {
      if (!response.ok) throw new Error('save failed')
      saveState.value = '已保存到工程'
    })
    .catch(() => { saveState.value = '保存失败' })
}

function exportDraw() {
  const blob = new Blob([JSON.stringify(editorData.value, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'speedrun-routes.json'
  link.click()
  URL.revokeObjectURL(url)
}

function isStepPoint(point) {
  return Boolean(editorRoute.value?.steps.some((step) => Math.hypot(point[0] - step.point[0], point[1] - step.point[1]) < 5))
}

const virtualPoints = computed(() => {
  const points = drawPoints.value
  return points.slice(0, -1).map((point, index) => {
    const next = points[index + 1]
    const mid = [(point[0] + next[0]) / 2, (point[1] + next[1]) / 2]
    return { index, point: mid, style: screenPoint(mid) }
  })
})

function startVirtual(index, event) {
  if (!editMode.value) return
  event.preventDefault()
  event.stopPropagation()
  const a = drawPoints.value[index]
  const b = drawPoints.value[index + 1]
  const point = [+((a[0] + b[0]) / 2).toFixed(1), +((a[1] + b[1]) / 2).toFixed(1)]
  drawPoints.value.splice(index + 1, 0, point)
  selectedDrawIndex.value = index + 1
  startDrag(index + 1, event)
}

function screenXY(point) {
  return {
    x: offset.x + (point[0] / SILKSONG_MAP_WIDTH) * stageSize.width * scale.value,
    y: offset.y + (point[1] / SILKSONG_MAP_HEIGHT) * canvasHeight.value * scale.value,
  }
}

function screenPoint(point) {
  return {
    left: `${offset.x + (point[0] / SILKSONG_MAP_WIDTH) * stageSize.width * scale.value}px`,
    top: `${offset.y + (point[1] / SILKSONG_MAP_HEIGHT) * canvasHeight.value * scale.value}px`,
  }
}

function handleScreenPoint(point) {
  return screenPoint(point)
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
  window.addEventListener('keydown', onEditorKey, true)
  window.addEventListener('keyup', onEditorKeyUp, true)
  window.addEventListener('click', closeContextMenu)
  if (import.meta.env.DEV) {
    fetch(`${import.meta.env.BASE_URL}api/speedrun-route`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (data?.routes) editorData.value = data
        editorLoaded.value = true
      })
      .catch(() => { editorLoaded.value = true })
  } else {
    editorLoaded.value = true
  }
})
onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  window.removeEventListener('keydown', onEditorKey, true)
  window.removeEventListener('keyup', onEditorKeyUp, true)
  window.removeEventListener('click', closeContextMenu)
})

const activeRoutes = computed(() =>
  SPEEDRUN_ROUTES.filter((route) => selectedRouteIds.value.includes(route.id)),
)

function routeStepCount(route) {
  return editorData.value.routes?.[route.id]?.steps?.length ?? route.steps.length
}

const primaryRoute = computed(() => activeRoutes.value[0] || null)

const currentRouteId = computed(() => primaryRoute.value?.id || 'mist')

const editorRoute = computed(() => editorData.value.routes?.[currentRouteId.value] || null)

const customPath = computed(() => {
  const points = drawPoints.value.length ? drawPoints.value : editorRoute.value?.path || []
  if (points.length < 2) return ''
  return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ')
})

const overlayPath = computed(() => {
  const points = drawPoints.value.length ? drawPoints.value : editorRoute.value?.path || []
  if (points.length < 2) return ''
  return points.map((point, index) => {
    const screen = screenXY(point)
    return `${index === 0 ? 'M' : 'L'} ${screen.x} ${screen.y}`
  }).join(' ')
})

watch(
  [currentRouteId, editorRoute],
  ([, route]) => {
    if (!route) return
    drawPoints.value = route.path.map((point) => [...point])
    saveState.value = ''
    resetHistory()
  },
  { immediate: true },
)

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

function pathArcForPoint(point) {
  const points = drawPoints.value.length ? drawPoints.value : editorRoute.value?.path || []
  if (points.length < 2) return 0
  let travelled = 0
  let best = Infinity
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]
    const b = points[i + 1]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const length = Math.hypot(dx, dy)
    const l2 = dx * dx + dy * dy || 1
    const t = Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dy) / l2))
    const x = a[0] + dx * t
    const y = a[1] + dy * t
    const distance = Math.hypot(point[0] - x, point[1] - y)
    if (distance < best) best = distance
    travelled += length
  }
  // second pass: return arc length at the closest segment
  travelled = 0
  let closestArc = 0
  best = Infinity
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]
    const b = points[i + 1]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const length = Math.hypot(dx, dy)
    const l2 = dx * dx + dy * dy || 1
    const t = Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dy) / l2))
    const x = a[0] + dx * t
    const y = a[1] + dy * t
    const distance = Math.hypot(point[0] - x, point[1] - y)
    if (distance < best) { best = distance; closestArc = travelled + length * t }
    travelled += length
  }
  return closestArc
}

const orderedSteps = computed(() => {
  const steps = editorRoute.value?.steps || []
  if (steps.length < 2) return steps
  if (editorRoute.value?.manualOrder) return steps
  return steps
    .map((step, originalIndex) => ({ step, originalIndex, arc: pathArcForPoint(step.point) }))
    .sort((a, b) => a.arc - b.arc || a.originalIndex - b.originalIndex)
    .map((entry) => entry.step)
})

let stepDragState = null
let suppressStepClick = false

function handleStepRowClick(stepId) {
  if (suppressStepClick) {
    suppressStepClick = false
    return
  }
  selectStep(stepId)
}

function beginStepDrag(index, event) {
  if (!editMode.value || event.button !== 0) return
  const step = activeStepList.value[index]
  if (!step) return
  const startY = event.clientY
  const id = step.id
  let moved = false
  const move = (moveEvent) => {
    if (!moved && Math.abs(moveEvent.clientY - startY) > 5) {
      moved = true
      draggedStepId.value = id
    }
    if (!moved) return
    const row = document.elementFromPoint(moveEvent.clientX, moveEvent.clientY)?.closest('.step-row')
    dragOverStepId.value = row?.getAttribute('data-step-id') || null
  }
  const up = (upEvent) => {
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
    if (moved) {
      const row = document.elementFromPoint(upEvent.clientX, upEvent.clientY)?.closest('.step-row')
      const targetId = row?.getAttribute('data-step-id')
      if (targetId && targetId !== id) {
        const rect = row.getBoundingClientRect()
        reorderStep(id, targetId, upEvent.clientY > rect.top + rect.height / 2)
      }
      suppressStepClick = true
      setTimeout(() => { suppressStepClick = false }, 0)
    }
    draggedStepId.value = null
    dragOverStepId.value = null
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
}

function reorderStep(draggedId, targetId, after = false) {
  if (!editorRoute.value) return
  const ids = orderedSteps.value.map((step) => step.id)
  const from = ids.indexOf(draggedId)
  if (from < 0) return
  ids.splice(from, 1)
  let insertAt = ids.indexOf(targetId)
  if (insertAt < 0) return
  if (after) insertAt += 1
  ids.splice(insertAt, 0, draggedId)
  const byId = new Map(editorRoute.value.steps.map((step) => [step.id, step]))
  editorRoute.value.steps = ids.map((stepId) => byId.get(stepId)).filter(Boolean)
  editorRoute.value.manualOrder = true
  pushHistory()
}

function startStepReorder(index, event) {
  const step = activeStepList.value[index]
  if (!step || !editMode.value) return
  draggedStepId.value = step.id
  event.dataTransfer?.setData('text/plain', step.id)
  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
}

function dropStep(targetIndex, event) {
  if (!editMode.value || !editorRoute.value || !draggedStepId.value) return
  const list = activeStepList.value
  const target = list[targetIndex]
  if (!target) return
  const rect = event.currentTarget.getBoundingClientRect()
  const after = event.clientY > rect.top + rect.height / 2
  const ids = list.map((step) => step.id)
  const from = ids.indexOf(draggedStepId.value)
  if (from < 0) return
  ids.splice(from, 1)
  let insertAt = ids.indexOf(target.id)
  if (insertAt < 0) return
  if (after) insertAt += 1
  ids.splice(insertAt, 0, draggedStepId.value)
  const byId = new Map(editorRoute.value.steps.map((step) => [step.id, step]))
  editorRoute.value.steps = ids.map((id) => byId.get(id)).filter(Boolean)
  editorRoute.value.manualOrder = true
  dragOverStepId.value = null
  pushHistory()
}

function sortStepsByPath() {
  if (!editorRoute.value) return
  const sorted = [...editorRoute.value.steps].sort((a, b) => pathArcForPoint(a.point) - pathArcForPoint(b.point))
  editorRoute.value.steps = sorted
  editorRoute.value.manualOrder = false
  pushHistory()
}

function endStepReorder() {
  draggedStepId.value = null
  dragOverStepId.value = null
}

const nodes = computed(() => {
  if (editorRoute.value) {
    return orderedSteps.value.map((step, index) => ({ ...step, routes: [], primaryIndex: index }))
  }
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

const selectedStep = computed(() => {
  if (!selectedStepId.value) return null
  if (editorRoute.value) return editorRoute.value.steps.find((step) => step.id === selectedStepId.value) || null
  return SPEEDRUN_STEPS[selectedStepId.value] || null
})

const activeGroup = computed(() =>
  activeGroupId.value ? displayNodes.value.find((node) => node.id === activeGroupId.value) : null,
)

const displayNodes = computed(() => {
  if (editorRoute.value) {
    const result = []
    const grouped = new Set(editorRoute.value.groups.flatMap((group) => group.members))
    for (const node of nodes.value) {
      if (!grouped.has(node.id)) result.push(node)
    }
    for (const group of editorRoute.value.groups) {
      const members = group.members.map((id) => nodes.value.find((node) => node.id === id)).filter(Boolean)
      if (members.length < 2) continue
      result.push({ id: group.id, title: group.title, point: group.point, type: 'group', isGroup: true, count: members.length, steps: members, color: group.color })
    }
    return result.sort((a, b) => (a.primaryIndex ?? 999) - (b.primaryIndex ?? 999))
  }
  const result = []
  for (const node of nodes.value) {
    const group = FIXED_GROUPS.find((item) => Math.hypot(node.point[0] - item.point[0], node.point[1] - item.point[1]) <= item.radius)
    if (!group) { result.push(node); continue }
    const id = `group:${group.key}`
    let aggregate = result.find((entry) => entry.id === id)
    if (!aggregate) {
      aggregate = { id, title: group.title, point: group.point, type: 'group', isGroup: true, count: 0, steps: [] }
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
  if (editorRoute.value) return orderedSteps.value.map((step, index) => ({ ...step, index }))
  if (!primaryRoute.value) return []
  return primaryRoute.value.steps.map((stepId, index) => ({ ...SPEEDRUN_STEPS[stepId], index }))
})

const selectedStepRoutes = computed(() => {
  if (!selectedStep.value) return []
  if (editorRoute.value) {
    const index = editorRoute.value.steps.findIndex((step) => step.id === selectedStep.value.id)
    return [`${editorRoute.value.name} · 第 ${index + 1} 步`]
  }
  return nodes.value.find((node) => node.id === selectedStep.value.id)?.routes.map(({ route, index }) => `${route.name} · 第 ${index + 1} 步`) || []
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
  ability: '#7c3aed',
  guide: '#b7791f',
  branch: '#7c3aed',
  backtrack: '#64748b',
  end: '#be123c',
  station: '#64748b',
  area: '#2563eb',
  item: '#7c3aed',
}

function nodeColor(type, custom) {
  return custom || NODE_COLORS[type] || '#475569'
}

function nodeBackground(node) {
  if (!node.isGroup) return nodeColor(node.type, node.color)
  const colors = [...new Set(node.steps.map((step) => nodeColor(step.type, step.color)))]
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

function readableTextColor(hex) {
  const value = String(hex || '').replace('#', '')
  if (value.length !== 6) return '#fff'
  const r = parseInt(value.slice(0, 2), 16)
  const g = parseInt(value.slice(2, 4), 16)
  const b = parseInt(value.slice(4, 6), 16)
  return (r * 299 + g * 587 + b * 114) / 1000 > 165 ? '#1e293b' : '#fff'
}

function stepBadgeStyle(step) {
  return {
    background: step.color || '#2563eb',
    color: readableTextColor(step.color),
  }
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

function startNodeDrag(node, event) {
  if (!editMode.value || event.button !== 0) return
  event.stopPropagation()
  const start = eventToMap(event)
  const initialPoint = [...node.point]
  const pathIndex = drawPoints.value.findIndex((entry) => Math.hypot(entry[0] - initialPoint[0], entry[1] - initialPoint[1]) < 8)
  let moved = false
  const move = (moveEvent) => {
    const point = eventToMap(moveEvent).map((value) => +value.toFixed(1))
    if (Math.hypot(point[0] - start[0], point[1] - start[1]) > 3) moved = true
    if (!moved) return
    node.point = point
    if (!node.isGroup) {
      const step = editorRoute.value?.steps.find((item) => item.id === node.id)
      if (step) step.point = point
    }
    if (node.isGroup) {
      const group = editorRoute.value?.groups.find((item) => item.id === node.id)
      if (group) group.point = point
      return
    }
    if (pathIndex >= 0) drawPoints.value[pathIndex] = point
  }
  const up = () => {
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
    if (moved) {
      suppressNodeClick = true
      setTimeout(() => { suppressNodeClick = false }, 0)
      pushHistory()
    }
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
}

function handleNodeClick(node) {
  if (suppressNodeClick) return
  if (node.isGroup) openGroup(node)
  else selectStep(node.id)
}

function nearestPathInfo(point) {
  if (drawPoints.value.length < 2) return null
  let best = null
  for (let i = 0; i < drawPoints.value.length - 1; i++) {
    const a = drawPoints.value[i]
    const b = drawPoints.value[i + 1]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const length = dx * dx + dy * dy || 1
    const t = Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dy) / length))
    const distance = Math.hypot(point[0] - (a[0] + dx * t), point[1] - (a[1] + dy * t))
    if (!best || distance < best.distance) best = { index: i, distance, point: [a[0] + dx * t, a[1] + dy * t] }
  }
  return best
}

function nearestStep(point) {
  if (!editorRoute.value) return null
  let best = null
  for (const step of editorRoute.value.steps) {
    const distance = Math.hypot(step.point[0] - point[0], step.point[1] - point[1])
    if (!best || distance < best.distance) best = { step, distance }
  }
  return best
}

function closeContextMenu() {
  contextMenu.value = null
}

function openMapMenu(event) {
  if (!editMode.value) return
  event.preventDefault()
  event.stopPropagation()
  const point = eventToMap(event)
  const stepNear = nearestStep(point)
  const pathNear = nearestPathInfo(point)
  const handle = event.target.closest('.edit-handle')
  const pathIndex = handle ? Number(handle.dataset.index) : (pathNear && pathNear.distance < 24 ? pathNear.index : -1)
  const items = []
  let overlapPathIndex = pathIndex
  if (stepNear && stepNear.distance < 26) {
    items.push({ label: '编辑步骤点', action: () => selectStep(stepNear.step.id) })
    items.push({ label: '删除步骤点', action: () => deleteStepById(stepNear.step.id) })
    let stepPathIndex = -1
    let stepPathDistance = Infinity
    drawPoints.value.forEach((entry, index) => {
      const distance = Math.hypot(entry[0] - stepNear.step.point[0], entry[1] - stepNear.step.point[1])
      if (distance < stepPathDistance) { stepPathDistance = distance; stepPathIndex = index }
    })
    if (stepPathDistance < 45) overlapPathIndex = stepPathIndex
    items.push({
      label: '删除连接点',
      action: () => {
        let nearestIndex = -1
        let nearest = Infinity
        drawPoints.value.forEach((entry, index) => {
          const distance = Math.hypot(entry[0] - stepNear.step.point[0], entry[1] - stepNear.step.point[1])
          if (distance < nearest) { nearest = distance; nearestIndex = index }
        })
        if (nearestIndex >= 0) deletePathPoint(nearestIndex)
      },
    })
  }
  if (overlapPathIndex >= 0) {
    // 步骤点重叠时连接点操作已在上面加入
  } else if (pathNear && pathNear.distance < 18) {
    items.push({ label: '在线段上加连接点', action: () => insertPathAt(point) })
  }
  const onLine = Boolean(event.target.closest('.custom-hit')) || (pathNear && pathNear.distance < 30)
  if (!items.length && onLine) {
    items.push({ label: '在线段上加连接点', action: () => insertPathAt(point) })
  }
  if (!items.length) items.push({ label: '添加步骤点', action: () => addStepAt(point) })
  contextMenu.value = { x: event.clientX, y: event.clientY, items }
}

function openStepMenu(event, node) {
  if (!editMode.value) return
  event.preventDefault()
  event.stopPropagation()
  if (node.isGroup) {
    contextMenu.value = { x: event.clientX, y: event.clientY, items: [{ label: '编辑聚合点', action: () => openGroup(node) }] }
    return
  }
  const items = [
    { label: '编辑步骤点', action: () => selectStep(node.id) },
    { label: '删除步骤点', action: () => deleteStepById(node.id) },
  ]
  const existing = drawPoints.value.findIndex((entry) => Math.hypot(entry[0] - inserted[0], entry[1] - inserted[1]) < 2.5)
  if (existing >= 0) return existing
  let nearestIndex = -1
  let nearest = Infinity
  drawPoints.value.forEach((entry, index) => {
    const distance = Math.hypot(entry[0] - node.point[0], entry[1] - node.point[1])
    if (distance < nearest) { nearest = distance; nearestIndex = index }
  })
  if (nearestIndex >= 0) items.push({ label: '删除连接点', action: () => deletePathPoint(nearestIndex) })
  contextMenu.value = { x: event.clientX, y: event.clientY, items }
}

function openHandleMenu(event, index) {
  if (!editMode.value) return
  event.preventDefault()
  event.stopPropagation()
  contextMenu.value = {
    x: event.clientX,
    y: event.clientY,
    items: [{ label: '删除连接点', action: () => deletePathPoint(index) }],
  }
}

function runContextItem(item) {
  item.action()
  closeContextMenu()
}

function deleteStepById(id) {
  const step = editorRoute.value?.steps.find((item) => item.id === id)
  if (!step) return
  editorRoute.value.steps = editorRoute.value.steps.filter((item) => item.id !== id)
  editorRoute.value.groups = editorRoute.value.groups
    .map((group) => ({ ...group, members: group.members.filter((member) => member !== id) }))
    .filter((group) => group.members.length > 1)
  const index = drawPoints.value.findIndex((point) => Math.hypot(point[0] - step.point[0], point[1] - step.point[1]) < 4)
  if (index >= 0) drawPoints.value.splice(index, 1)
  if (selectedStepId.value === id) selectedStepId.value = null
}

function deletePathPoint(index) {
  drawPoints.value.splice(index, 1)
  selectedDrawIndex.value = -1
  pushHistory()
}

function closePointEditor() {
  const draft = draftStepId.value
  const step = selectedStep.value
  if (draft && step && step.id === draft && step.title === '新步骤' && !step.area && !step.tips.length) {
    deleteStepById(draft)
    draftStepId.value = null
    selectedStepId.value = null
    return
  }
  draftStepId.value = null
  selectedStepId.value = null
}

function onStageDoubleClick(event) {
  if (!editMode.value) return
  if (event.target.closest('.route-node, .route-popover, .edit-handle, .virtual-point, .speedrun-legend, .custom-hit')) return
  addStepAt(eventToMap(event))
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
          <span class="route-count">{{ routeStepCount(route) }}</span>
        </button>
      </div>
    </div>

    <div class="speedrun-layout">
      <div class="speedrun-map-card">
        <div class="map-legend">
          <span class="legend-flow"><i />路线</span>
          <span class="legend-step"><i class="legend-step-dot" />步骤</span>


          <button v-if="isDev" type="button" class="map-reset" @click="toggleEdit">{{ editMode ? '退出编辑' : '编辑' }}</button>
          <div class="map-zoom">
            <button type="button" title="缩小" @click="zoomBy(1 / 1.2)">−</button>
            <button type="button" class="zoom-value" title="复位" @click="resetView">{{ Math.round(scale * 100) }}%</button>
            <button type="button" title="放大" @click="zoomBy(1.2)">+</button>
          </div>
        </div>

        <div v-if="editMode" class="draw-panel">
          <div class="draw-hint">单击步骤编辑 · 双击地图加步骤 · 拖点移动 · Ctrl+Z 后退 · Ctrl+Shift+Z 前进 · Ctrl+S 保存</div>
          <div class="draw-actions">
            <button type="button" :disabled="historyIndex <= 0" @click="undoHistory">后退</button>
            <button type="button" :disabled="historyIndex >= history.length - 1" @click="redoHistory">前进</button>
            <button type="button" title="按线路位置重排步骤" @click="sortStepsByPath">按线路排序</button>
            <button type="button" @click="saveDraw">保存</button>
            <b v-if="drawSaved">{{ drawSaved }}</b>
          </div>
        </div>

        <div v-if="editMode && selectedStep" class="point-editor" @click.stop>
          <button type="button" class="editor-close" title="关闭" @click="closePointEditor">×</button>
          <strong>{{ draftStepId === selectedStep.id ? '新建步骤' : '编辑点位' }}</strong>
          <label>标题<input v-model="selectedStep.title" @change="pushHistory" /></label>
          <label>区域<input v-model="selectedStep.area" @change="pushHistory" /></label>
          <div class="color-field">
            <span>颜色</span>
            <div class="color-presets">
              <button
                v-for="preset in STEP_COLOR_PRESETS"
                :key="preset.label"
                type="button"
                class="color-swatch"
                :class="{ 'is-active': selectedStep.color.toLowerCase() === preset.color }"
                :style="{ background: preset.color }"
                :title="preset.label"
                @click="applyStepColor(preset.color)"
              >{{ preset.label }}</button>
            </div>
            <label class="custom-color">自定义<input v-model="selectedStep.color" type="color" @change="pushHistory" /></label>
          </div>
          <label>说明<textarea v-model="tipsText" rows="4" @keydown.stop @change="pushHistory" /></label>
          <button type="button" class="delete-step" @click="deleteSelectedStep">删除此步骤</button>

        </div>

        <div ref="stageRef" class="speedrun-map-stage" :class="{ 'is-editing': editMode }" @wheel.prevent="onWheel" @click="onStageClick"
          @dblclick="onStageDoubleClick"
          @contextmenu.prevent>
          <div class="speedrun-map-canvas" :style="canvasStyle" @pointerdown="onPanDown" @pointermove="onPanMove" @pointerup="onPanUp" @pointercancel="onPanUp">
            <img :src="mapImage" alt="丝之歌速通路线地图" draggable="false" />
            <svg
              class="route-svg"
              :class="{ 'has-selection': selectedStepId || activeGroupId || selectedSegmentKey }"
              :viewBox="`0 0 ${SILKSONG_MAP_WIDTH} ${SILKSONG_MAP_HEIGHT}`"
              preserveAspectRatio="none"
              shape-rendering="geometricPrecision"
              aria-hidden="true"
            >
              <template v-if="!customPath">
              <g v-for="(segment, index) in segments" :key="`${segment.route.id}-${index}`">
                <path
                  class="route-line"
                  :class="{ 'is-active': isSegmentActive(segment), 'is-selected': isSegmentSelected(segment) }"
                  :d="segmentPath(segment, index)"
                  fill="none"
                  :stroke="segment.route.color"
                  stroke-width="6"
                  vector-effect="non-scaling-stroke"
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
                  vector-effect="non-scaling-stroke"
                  stroke-dasharray="2 18"
                  stroke-linecap="round"
                />
                <path
                  class="route-hit"
                  :d="segmentPath(segment, index)"
                  fill="none"
                  stroke="transparent"
                  stroke-width="20"
                  vector-effect="non-scaling-stroke"
                  @pointerdown.stop
                  @click="selectSegment(segment, $event)"
                />
              </g>
              </template>
            </svg>


          </div>
          <svg
            class="route-svg route-overlay"
            :viewBox="`0 0 ${stageSize.width} ${stageSize.height}`"
            :style="{ width: `${stageSize.width}px`, height: `${stageSize.height}px` }"
            preserveAspectRatio="none"
            shape-rendering="geometricPrecision"
            aria-hidden="true"
          >
            <path v-if="overlayPath" class="custom-route" :d="overlayPath" fill="none" :stroke="primaryRoute?.color || '#2563eb'" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
            <path v-if="overlayPath" class="custom-flow" :d="overlayPath" fill="none" stroke="white" stroke-width="2" stroke-dasharray="2 18" stroke-linecap="round" />
          </svg>
            <button
              v-for="node in displayNodes"
              :key="node.id"
              type="button"
              class="route-node"
              :class="[stepClass(node), { 'is-selected': selectedStepId === node.id || activeGroupId === node.id, 'is-group': node.isGroup }]"
              :style="nodeStyle(node)"
              :title="node.title"
              :aria-label="node.isGroup ? `${node.title}，${node.count} 个步骤` : `${node.primaryIndex + 1}. ${node.title}`"
              @pointerdown="startNodeDrag(node, $event)"
              @click.stop="handleNodeClick(node)"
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
              v-else-if="selectedStep && !editMode"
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
                <li v-for="tip in selectedStep.tips.filter(Boolean)" :key="tip">{{ tip }}</li>
              </ul>
            </div>

          <template v-if="editMode">
          <template v-for="(point, index) in drawPoints" :key="`draw-${index}`">
            <button
              v-if="editMode && !isStepPoint(point)"
              type="button"
              class="edit-handle"
              :class="{ 'is-selected': selectedDrawIndex === index }"
              :style="handleScreenPoint(point)"
              :data-index="index"
              title="线路控制点：拖动改线，右键删除"
              @pointerdown="startDrag(index, $event)"
              @click.stop="selectedDrawIndex = index"
              @contextmenu.stop.prevent="openHandleMenu($event, index)"
            />
          </template>
          <template v-if="false">
            <button
              v-for="item in virtualPoints"
              :key="`virtual-${item.index}`"
              type="button"
              class="virtual-point"
              :style="item.style"
              title="拖动或在线上加点"
              @pointerdown="startVirtual(item.index, $event)"
              @click.stop
            />
          </template>
          </template>
        </div>
      </div>

      <aside class="speedrun-side">
        <div class="step-list">
          <button
            v-for="(step, index) in activeStepList"
            :key="step.id"
            type="button"
            class="step-row"
            :class="[stepClass(step), { 'is-selected': selectedStepId === step.id, 'is-dragging': draggedStepId === step.id, 'is-drag-over': dragOverStepId === step.id }]"
            :data-step-id="step.id"
            @pointerdown="beginStepDrag(index, $event)"
            @click="handleStepRowClick(step.id)"
          >
            <span class="step-number" :style="stepBadgeStyle(step)">{{ step.index + 1 }}</span>
            <span class="step-copy"><strong>{{ step.title }}</strong></span>
          </button>
        </div>
      </aside>
    </div>
    <div v-if="contextMenu" class="context-menu" :style="{ left: `${contextMenu.x}px`, top: `${contextMenu.y}px` }" @click.stop>
      <button v-for="item in contextMenu.items" :key="item.label" type="button" @click="runContextItem(item)">{{ item.label }}</button>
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

.speedrun-map-stage.is-editing {
  cursor: default;
}

.speedrun-map-stage.is-editing .route-node {
  cursor: grab;
}

.custom-hit {
  cursor: crosshair;
  pointer-events: none;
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

  > img {
    display: block;
    image-rendering: -webkit-optimize-contrast;
    width: 100%;
    height: 100%;
    object-fit: fill;
    user-select: none;
  }
}

.route-overlay {
  z-index: 3;
  pointer-events: none;
}

.route-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.route-line,
.route-flow,
.custom-route,
.custom-flow {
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
  z-index: 22;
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
  z-index: 40;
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

.draw-bar {
  display: flex;
  flex: none;
  gap: 8px;
  align-items: center;
  margin-bottom: 8px;
  padding: 6px 8px;
  border: 1px solid #dbe4f0;
  border-radius: 9px;
  background: #f8fafc;
  color: #64748b;
  font-size: 0.72rem;

  button {
    padding: 3px 8px;
    border: 1px solid #d7dbe2;
    border-radius: 6px;
    background: #fff;
    color: #475569;
    font: inherit;
    font-size: 0.72rem;
    cursor: pointer;
  }

  b {
    margin-left: auto;
    color: #7c3aed;
    font-weight: 500;
  }
}

.edit-handle {
  position: absolute;
  z-index: 21;
  width: 10px;
  height: 10px;
  padding: 0;
  border: 2px solid #f8fafc;
  border-radius: 2px;
  background: #0ea5e9;
  box-shadow: 0 1px 4px rgb(0 0 0 / 55%);
  cursor: grab;
  transform: translate(-50%, -50%) rotate(45deg);
  touch-action: none;

  &::before {
    content: '';
    position: absolute;
    inset: -2px;
    border-radius: 50%;
  }

  &::before {
    position: absolute;
    inset: -8px;
    border-radius: 50%;
    content: "";
  }

  &:hover,
  &.is-selected {
    background: #f59e0b;
    box-shadow: 0 0 0 4px rgb(245 158 11 / 28%);
  }

  &:active {
    cursor: grabbing;
  }
}

.custom-route {
  opacity: 0.88;
}

.custom-flow {
  animation: route-flow 1.35s linear infinite;
  pointer-events: none;
}

.map-legend {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 30;
  display: flex;
  flex-wrap: wrap;
  gap: 6px 10px;
  align-items: center;
  padding: 6px 9px;
  border: 1px solid rgb(255 255 255 / 16%);
  border-radius: 9px;
  background: rgb(16 22 32 / 92%);
  color: #dce6f5;
  font-size: 0.7rem;
  box-shadow: 0 6px 18px rgb(0 0 0 / 28%);
  backdrop-filter: blur(8px);

  b {
    color: #ffd8a8;
  }
}

.legend-flow {
  display: inline-flex;
  gap: 4px;
  align-items: center;

  i {
    position: relative;
    display: inline-block;
    width: 22px;
    height: 3px;
    overflow: hidden;
    border-radius: 999px;
    background: #2563eb;

    &::after {
      position: absolute;
      inset: 0;
      background: repeating-linear-gradient(90deg, transparent 0 6px, rgb(255 255 255 / 90%) 6px 8px);
      content: "";
      animation: legend-flow 1.2s linear infinite;
    }
  }
}

@keyframes legend-flow {
  to { transform: translateX(8px); }
}

.legend-step-dot {
  display: inline-block;
  width: 16px;
  height: 16px;
  margin-right: 4px;
  border: 2px solid #fff;
  border-radius: 50%;
  background: conic-gradient(#2563eb 0 25%, #c2410c 25% 45%, #b7791f 45% 65%, #7c3aed 65% 82%, #be123c 82% 100%);
  box-sizing: border-box;
  vertical-align: middle;
  box-shadow: 0 1px 3px rgb(0 0 0 / 55%);
}

.legend-group-dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-right: 4px;
  border: 1.5px solid #fff;
  border-radius: 50%;
  background: conic-gradient(#2563eb 0 120deg, #64748b 120deg 240deg, #c2410c 240deg 360deg);
  box-sizing: border-box;
  vertical-align: middle;
}

.point-editor {
  position: absolute;
  top: 52px;
  right: 10px;
  z-index: 31;
  display: grid;
  width: 220px;
  gap: 6px;
  padding: 9px 10px;
  border: 1px solid rgb(255 255 255 / 16%);
  border-radius: 9px;
  background: rgb(16 22 32 / 95%);
  color: #dce6f5;
  font-size: 0.72rem;
  box-shadow: 0 6px 18px rgb(0 0 0 / 30%);
  backdrop-filter: blur(8px);

  strong {
    color: #fff;
    font-size: 0.78rem;
  }

  label {
    display: grid;
    gap: 3px;
    color: #aab6c8;
  }

  input,
  select,
  textarea {
    width: 100%;
    padding: 4px 6px;
    border: 1px solid rgb(255 255 255 / 18%);
    border-radius: 5px;
    background: rgb(255 255 255 / 8%);
    color: #fff;
    font: inherit;
    font-size: 0.72rem;
    box-sizing: border-box;
  }

  textarea {
    resize: vertical;
  }

  select {
    color-scheme: dark;
  }

  option {
    background: #0f172a;
    color: #e8eef7;
  }

  input[type="color"] {
    height: 26px;
    padding: 2px;
  }
}

.group-editor {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center;
  padding-top: 4px;
  border-top: 1px solid rgb(255 255 255 / 12%);

  select {
    flex: 1;
    min-width: 90px;
  }

  button {
    padding: 3px 6px;
    border: 1px solid rgb(255 255 255 / 18%);
    border-radius: 5px;
    background: rgb(255 255 255 / 8%);
    color: #fff;
    font: inherit;
    font-size: 0.68rem;
    cursor: pointer;
  }
}

.draw-panel {
  position: absolute;
  top: 52px;
  left: 10px;
  z-index: 30;
  display: grid;
  gap: 5px;
  padding: 7px 9px;
  border: 1px solid rgb(255 255 255 / 16%);
  border-radius: 9px;
  background: rgb(16 22 32 / 92%);
  color: #dce6f5;
  font-size: 0.7rem;
  box-shadow: 0 6px 18px rgb(0 0 0 / 28%);
  backdrop-filter: blur(8px);
}

.draw-modes {
  display: flex;
  gap: 3px;

  button {
    flex: 1;
    padding: 3px 6px;
    border: 1px solid rgb(255 255 255 / 18%);
    border-radius: 5px;
    background: rgb(255 255 255 / 6%);
    color: #dce6f5;
    font: inherit;
    font-size: 0.68rem;
    cursor: pointer;

    &.is-active {
      border-color: #60a5fa;
      background: #2563eb;
      color: #fff;
    }
  }
}

.draw-hint { color: #aab6c8; }

.virtual-point {
  position: absolute;
  z-index: 19;
  width: 8px;
  height: 8px;
  padding: 0;
  width: 9px;
  height: 9px;
  border: 1.5px dashed #f8fafc;
  border-radius: 50%;
  background: #0ea5e9;
  box-shadow: 0 1px 4px rgb(0 0 0 / 65%);
  cursor: grab;
  transform: translate(-50%, -50%);
  touch-action: none;

  &::before {
    content: '';
    position: absolute;
    inset: -8px;
    border-radius: 50%;
  }

  &:hover {
    border-color: #f59e0b;
    background: #f59e0b;
  }
}

.color-field {
  display: grid;
  gap: 5px;
  margin-top: 2px;

  > span {
    color: #93a4bb;
    font-size: 0.66rem;
  }
}

.color-presets {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
}

.color-swatch {
  height: 24px;
  padding: 0;
  border: 1px solid rgb(255 255 255 / 20%);
  border-radius: 5px;
  color: #fff;
  font: inherit;
  font-size: 0.58rem;
  line-height: 1;
  text-shadow: 0 1px 2px rgb(0 0 0 / 55%);
  cursor: pointer;

  &.is-active {
    outline: 2px solid #f8fafc;
    outline-offset: 1px;
  }
}

.custom-color {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.66rem;
  color: #93a4bb;
  cursor: pointer;

  input {
    flex: 1;
    width: auto;
    min-width: 0;
    height: 24px;
    padding: 2px;
    border: 1px solid rgb(255 255 255 / 20%);
    border-radius: 4px;
    background: transparent;
    cursor: pointer;
  }

  input::-webkit-color-swatch-wrapper {
    padding: 0;
  }

  input::-webkit-color-swatch {
    border: 0;
    border-radius: 3px;
  }
}

.editor-close {
  position: absolute;
  top: 5px;
  right: 6px;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #aab6c8;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
}

.context-menu {
  position: fixed;
  z-index: 200;
  display: grid;
  min-width: 150px;
  padding: 4px;
  border: 1px solid rgb(255 255 255 / 18%);
  border-radius: 8px;
  background: rgb(16 22 32 / 97%);
  box-shadow: 0 10px 28px rgb(0 0 0 / 45%);
  backdrop-filter: blur(8px);

  button {
    padding: 6px 9px;
    border: 0;
    border-radius: 5px;
    background: transparent;
    color: #e8eef7;
    font: inherit;
    font-size: 0.74rem;
    text-align: left;
    cursor: pointer;

    &:hover { background: rgb(255 255 255 / 12%); }
  }
}


.delete-step {
  padding: 3px 6px;
  border: 1px solid rgb(255 255 255 / 18%);
  border-radius: 5px;
  background: rgb(239 68 68 / 20%);
  color: #fecaca;
  font: inherit;
  font-size: 0.68rem;
  cursor: pointer;
}

.draw-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center;

  button {
    padding: 3px 7px;
    border: 1px solid rgb(255 255 255 / 18%);
    border-radius: 6px;
    background: rgb(255 255 255 / 7%);
    color: #e8eef7;
    font: inherit;
    font-size: 0.7rem;
    cursor: pointer;

    &:hover { background: rgb(255 255 255 / 14%); }
  }

  b { color: #86efac; font-weight: 500; }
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

.map-legend .map-reset {
  padding: 3px 7px;
  border: 1px solid rgb(255 255 255 / 18%);
  border-radius: 6px;
  background: rgb(255 255 255 / 7%);
  color: #e8eef7;
  font: inherit;
  font-size: 0.7rem;
  cursor: pointer;
}

.map-legend .map-zoom {
  border-color: rgb(255 255 255 / 18%);
  background: rgb(255 255 255 / 7%);

  button {
    color: #e8eef7;

    &:hover { background: rgb(255 255 255 / 12%); }
  }

  .zoom-value {
    border-color: rgb(255 255 255 / 18%);
  }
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

.step-row[draggable="true"] {
  cursor: grab;
}

.step-row.is-dragging {
  opacity: 0.45;
}

.step-row.is-drag-over {
  box-shadow: inset 3px 0 0 #2563eb;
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
