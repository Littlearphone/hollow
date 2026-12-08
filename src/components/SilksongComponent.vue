<script setup>
/**
 * 丝之歌收集品解析页面
 *
 * 功能、收集品数据与判定逻辑来源：
 * https://github.com/rainincat/rainincat.github.io （作者：rainincat）
 * UI 按本项目的 naive-ui 风格重写，署名与地址集中放在页脚的「声明与引用」弹窗中。
 */
import { computed, reactive, ref, watch } from 'vue'
import { NAlert } from 'naive-ui'
import SilksongMap from '@/components/SilksongMap.vue'
import UsageModal from '@/components/UsageModal.vue'
import { SILKSONG_CATEGORIES } from '@/data/silksongCategories.js'
import { SILKSONG_MAP_POINTS } from '@/data/silksongMap.js'
import { useFileStore } from '@/stores/files.js'
import { decodeSilksongSaveBytes, parseSilksongSaveText } from '@/utils/silksong.js'

const CATEGORIES = SILKSONG_CATEGORIES

const files = useFileStore()
const errorMessage = ref('')
const result = ref(null)
const viewMode = ref('list')
const completionOnly = ref(false)
const usageOpen = ref(false)
const expanded = reactive(
  Object.fromEntries(CATEGORIES.map((category) => [category.key, false])),
)
const statusFilters = reactive({
  已完成: true,
  未完成: true,
  疑似BUG: true,
})

function toggleStatus(status) {
  statusFilters[status] = !statusFilters[status]
}

function categorySoft(color) {
  const value = color.replace('#', '')
  const r = Number.parseInt(value.slice(0, 2), 16)
  const g = Number.parseInt(value.slice(2, 4), 16)
  const b = Number.parseInt(value.slice(4, 6), 16)
  const mix = (channel) => Math.round(channel * 0.1 + 255 * 0.9)
  return `rgb(${mix(r)} ${mix(g)} ${mix(b)})`
}

const visibleCategories = computed(() =>
  completionOnly.value
    ? CATEGORIES.filter((category) => category.completion !== false)
    : CATEGORIES,
)

function categoryItems(category) {
  if (!result.value) return []
  return result.value.lists[category.key].filter(
    (item) => !completionOnly.value || item.completion !== false,
  )
}

function visibleList(category) {
  return categoryItems(category).filter((item) => statusFilters[item.status])
}

const completionTotal = computed(() =>
  visibleCategories.value.reduce(
    (total, category) => total + categoryItems(category).length,
    0,
  ),
)

watch(
  () => files.request?.id,
  () => {
    const request = files.request
    if (!request || request.tool !== 'silksong') return
    loadFile(request)
  },
  { immediate: true },
)

const mapItems = computed(() => {
  if (!result.value) {
    return []
  }
  return CATEGORIES.filter(
    (category) =>
      !category.hideOnMap &&
      (!completionOnly.value || category.completion !== false),
  ).flatMap((category) =>
    result.value.lists[category.key]
      .filter(
        (item) =>
          item.status !== '已完成' &&
          (!completionOnly.value || item.completion !== false),
      )
      .map((item) => ({ ...item, category })),
  )
})

const mapPinnableCount = computed(
  () =>
    mapItems.value.filter(
      (item) => !item.mapUnavailable && SILKSONG_MAP_POINTS[item.cId],
    ).length,
)

async function loadFile(request) {
  const file = request.file
  const extension = file.name.includes('.')
    ? file.name.split('.').pop().toLowerCase()
    : ''

  viewMode.value = 'list'
  errorMessage.value = ''

  if (!['json', 'txt', 'dat'].includes(extension)) {
    result.value = null
    errorMessage.value = `【${file.name}】读取失败：只支持 .json、.dat、.txt 格式的存档文件`
    files.markFailed('silksong')
    return
  }

  try {
    const text =
      extension === 'dat'
        ? decodeSilksongSaveBytes(new Uint8Array(await file.arrayBuffer()))
        : await file.text()

    result.value = parseSilksongSaveText(text)
    for (const category of CATEGORIES) {
      expanded[category.key] = false
    }
    files.markLoaded('silksong', file.name)
  } catch (error) {
    result.value = null
    errorMessage.value = error instanceof Error ? error.message : String(error)
    files.markFailed('silksong')
  }
}

function countText(category) {
  const items = categoryItems(category)
  if (items.length === 0) {
    return '解析异常'
  }
  if (category.quantityKey) {
    return `${result.value.quantities[category.quantityKey]}/${items.length}`
  }
  const completed = items.filter((item) => item.status === '已完成').length
  return `${completed}/${items.length}`
}

function statusClass(status) {
  if (status === '已完成') {
    return 'is-done'
  }
  if (status === '疑似BUG') {
    return 'is-bug'
  }
  return 'is-missing'
}
</script>

<template>
  <div class="silksong" :class="{ 'is-map': result && viewMode === 'map' }">
    <div
      v-if="!result"
      class="upload-area"
      role="button"
      tabindex="0"
      @click="files.pickFile('silksong')"
      @keydown.enter.prevent="files.pickFile('silksong')"
      @keydown.space.prevent="files.pickFile('silksong')"
    >
      <div class="upload-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="34" height="34">
          <path d="M12 16V4m0 0L7 9m5-5 5 5M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </div>
      <h3>{{ files.loading.silksong ? '正在读取存档…' : '点击选择存档，或把文件拖入窗口' }}</h3>
      <p class="upload-sub">支持格式：.json、.dat、.txt</p>
    </div>

    <button v-if="!result" type="button" class="upload-usage" @click="usageOpen = true">
      使用说明与常见问题
    </button>

    <n-alert v-if="errorMessage" class="error-alert" type="error" :bordered="false">
      {{ errorMessage }}
    </n-alert>

    <template v-if="result">
      <div class="result-meta" :class="{ 'is-map': viewMode === 'map' }">
        <div v-if="viewMode === 'list'" class="result-meta-text">
          <span v-if="completionOnly">共 {{ completionTotal }} 个计分项</span>
          <span v-else>共解析 {{ result.total }} 个收集品条目</span>
          <span class="legend">
            <button
              type="button"
              class="status is-done"
              :class="{ 'is-off': !statusFilters['已完成'] }"
              :aria-pressed="statusFilters['已完成']"
              title="显示/隐藏已完成条目"
              @click="toggleStatus('已完成')"
            >【已完成】</button>
            <button
              type="button"
              class="status is-missing"
              :class="{ 'is-off': !statusFilters['未完成'] }"
              :aria-pressed="statusFilters['未完成']"
              title="显示/隐藏未完成条目"
              @click="toggleStatus('未完成')"
            >【未完成】</button>
            <button
              type="button"
              class="status is-bug"
              :class="{ 'is-off': !statusFilters['疑似BUG'] }"
              :aria-pressed="statusFilters['疑似BUG']"
              title="场景标记与存档状态不一致的条目，可能需要核对"
              @click="toggleStatus('疑似BUG')"
            >【疑似BUG】</button>
          </span>
        </div>
        <div class="result-actions">
          <span v-if="viewMode === 'map'" class="map-usage-note">
            图钉为未收集点位，黄边为「疑似BUG」；点位按房间中心或已知坐标校准。
          </span>
          <button
            type="button"
            class="completion-toggle"
            :class="{ 'is-active': completionOnly }"
            :aria-pressed="completionOnly"
            title="只显示计入100%完成度的条目，隐藏额外收集和非计分工具"
            @click="completionOnly = !completionOnly"
          >
            100%核对
          </button>
          <button type="button" class="usage-link" @click="usageOpen = true">使用说明</button>
          <div class="view-switch" role="group" aria-label="展示方式">
            <button
              type="button"
              :class="{ 'is-active': viewMode === 'list' }"
              :aria-pressed="viewMode === 'list'"
              @click="viewMode = 'list'"
            >
              列表
            </button>
            <button
              type="button"
              :class="{ 'is-active': viewMode === 'map' }"
              :aria-pressed="viewMode === 'map'"
              @click="viewMode = 'map'"
            >
              地图
              <span v-if="mapPinnableCount" class="switch-badge">{{ mapPinnableCount }}</span>
            </button>
          </div>
        </div>
      </div>

      <template v-if="viewMode === 'list'">
        <section
          v-for="category in visibleCategories"
          :key="category.key"
          class="show-card"
          :class="`type-${category.key}`"
          :style="{ '--accent': category.color, '--soft': categorySoft(category.color) }"
        >
          <button
            type="button"
            class="card-header"
            :aria-expanded="expanded[category.key]"
            :aria-label="`${category.title}，点击${expanded[category.key] ? '收起' : '展开'}列表`"
            :title="expanded[category.key] ? '收起列表' : '展开列表'"
            @click="expanded[category.key] = !expanded[category.key]"
          >
            <h3 :style="{ color: category.color }">
              {{ category.title }}
              <span class="count">（{{ countText(category) }}）</span>
            </h3>
            <svg
              class="arrow"
              :class="{ 'is-up': expanded[category.key] }"
              viewBox="0 0 30 20"
              width="26"
              height="18"
              aria-hidden="true"
            >
              <path d="M3 3 L15 15 L27 3" fill="none" stroke="currentColor" stroke-width="2" />
            </svg>
          </button>
          <ol v-show="expanded[category.key]" class="item-list">
            <li v-for="item in visibleList(category)" :key="item.cId">
              <span
                class="status"
                :class="statusClass(item.status)"
                :title="item.axis ? `位置：${item.axis}` : ''"
              >【{{ item.status }}】</span>
              <span class="scene">
                <b v-if="item.name" class="item-name">{{ item.name }}</b>
                <span v-if="item.name" class="item-location">{{ item.scene }}</span>
                <template v-else>{{ item.scene }}</template>
                <span v-if="item.act === 3" class="act-tag">第三幕</span>
                <span v-if="item.mapUnavailable" class="no-map-tag">无地图点</span>
                <ul v-if="item.notes?.length" class="item-notes">
                  <li v-for="note in item.notes" :key="`${note.label}-${note.text}`">
                    <span class="item-note-label" :style="{ color: category.color }">{{ note.label }}</span>
                    <span class="item-note-text">{{ note.text }}</span>
                  </li>
                </ul>
                <span v-else-if="item.description" class="item-desc">{{ item.description }}</span>
              </span>
            </li>
          </ol>
        </section>
      </template>

      <SilksongMap v-else :items="mapItems" />
    </template>

    <UsageModal v-model:show="usageOpen" />
  </div>
</template>

<style scoped lang="scss">
.silksong {
  max-width: 920px;
  margin: 0 auto;
  padding: 14px 4px 24px;

  &.is-map {
    max-width: none;
    padding: 0;
  }
}

.upload-usage {
  display: block;
  margin: 10px auto 0;
  padding: 3px 6px;
  border: none;
  background: transparent;
  color: royalblue;
  font: inherit;
  font-size: 0.78rem;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
}

.upload-area {
  margin-top: 10px;
  padding: 26px 20px;
  border: 2px dashed #c8ced8;
  border-radius: 12px;
  background: #fafbfc;
  text-align: center;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    transform 0.2s ease;
  outline: none;

  &:hover,
  &:focus-visible {
    border-color: royalblue;
    background: #f1f6ff;
  }

  .upload-icon {
    color: royalblue;
    line-height: 0;
  }

  h3 {
    margin: 8px 0 4px;
    color: #303133;
    font-size: 1.1rem;
  }

  .upload-sub {
    margin: 0;
    color: #7a828e;
    font-size: 0.86rem;
  }
}

.error-alert {
  margin-top: 14px;
}

.result-meta {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  flex-wrap: wrap;
  gap: 10px 16px;
  align-items: center;
  justify-content: space-between;
  margin: 0 0 4px;
  padding: 10px 16px;
  border-bottom: 1px solid #e8ebf0;
  background: #f8f9fa;
  box-sizing: border-box;
  color: #606266;
  font-size: 0.86rem;

  .legend {
    display: inline-flex;
    gap: 10px;

    .status {
      padding: 0;
      border: 0;
      background: transparent;
      font: inherit;
      font-weight: 600;
      cursor: pointer;
      transition: opacity 0.15s ease;

      &.is-off {
        opacity: 0.35;
      }

      &:hover {
        text-decoration: underline;
      }
    }
  }

  &.is-map {
    justify-content: flex-end;
  }
}

.result-meta-text {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  align-items: center;
}

.result-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.map-usage-note {
  max-width: 520px;
  color: #8a94a6;
  font-size: 0.72rem;
  line-height: 1.45;
}

.completion-toggle {
  padding: 6px 12px;
  border: 1px solid #d7dbe2;
  border-radius: 9px;
  background: #fff;
  color: #5b6472;
  font: inherit;
  font-size: 0.76rem;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease,
    color 0.15s ease,
    box-shadow 0.15s ease;

  &:hover {
    border-color: royalblue;
    color: royalblue;
  }

  &.is-active {
    border-color: #1d4ed8;
    background: #2563eb;
    color: #fff;
    font-weight: 600;
    box-shadow: 0 0 0 3px rgb(37 99 235 / 18%);
  }

  &.is-active:hover {
    border-color: #1e40af;
    background: #1d4ed8;
    color: #fff;
  }
}

.usage-link {
  padding: 3px 6px;
  border: none;
  background: transparent;
  color: #6b7280;
  font: inherit;
  font-size: 0.76rem;
  cursor: pointer;

  &:hover {
    color: royalblue;
    text-decoration: underline;
  }
}

.view-switch {
  display: inline-flex;
  padding: 2px;
  border: 1px solid #e2e6ed;
  border-radius: 9px;
  background: #f3f5f8;

  button {
    display: inline-flex;
    gap: 5px;
    align-items: center;
    padding: 5px 13px;
    border: none;
    border-radius: 7px;
    background: transparent;
    color: #5b626d;
    font: inherit;
    font-size: 0.82rem;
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
}

.switch-badge {
  min-width: 18px;
  padding: 1px 5px;
  border-radius: 999px;
  background: rgb(65 105 225 / 12%);
  color: royalblue;
  font-size: 0.7rem;
  font-weight: 700;
  line-height: 1.4;
  text-align: center;
}

.show-card {
  --accent: #909399;
  --soft: #f4f4f5;

  margin: 12px 0;
  overflow: hidden;
  border: 2px solid var(--accent);
  border-radius: 10px;
  background: #fff;

  &.type-heart {
    --accent: #67c23a;
    --soft: #f0f9eb;
  }

  &.type-silk {
    --accent: #409eff;
    --soft: #ebf5ff;
  }

  &.type-box {
    --accent: #909399;
    --soft: #f4f4f5;
  }

  &.type-metal {
    --accent: #e6a23c;
    --soft: #fdf6ec;
  }

  &.type-berry {
    --accent: #e85d9e;
    --soft: #fdf0f6;
  }

  &.type-flea {
    --accent: #20a8a0;
    --soft: #ecf9f8;
  }

  &.type-relic {
    --accent: #8e6bd1;
    --soft: #f5f1fd;
  }

  .card-header {
    --arrow-scale: 1;

    display: flex;
    width: 100%;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
    border: none;
    background: var(--soft);
    color: #303133;
    font: inherit;
    text-align: left;
    cursor: pointer;
    transition: background-color 0.2s ease;

    h3 {
      margin: 0;
      font-size: 1rem;
    }

    .count {
      color: #5b626d;
      font-weight: 500;
    }

    .arrow {
      flex: none;
      color: var(--accent);
      transform: rotate(0deg) scale(var(--arrow-scale));
      transition:
        transform 0.24s cubic-bezier(0.2, 0.9, 0.3, 1.35),
        color 0.2s ease,
        filter 0.2s ease;

      &.is-up {
        transform: rotate(180deg) scale(var(--arrow-scale));
      }
    }

    &:hover {
      background: color-mix(in srgb, var(--soft) 86%, var(--accent) 14%);

      .arrow {
        --arrow-scale: 1.3;

        color: color-mix(in srgb, var(--accent) 62%, #1f2d3d);
        filter: drop-shadow(0 2px 3px rgb(0 0 0 / 22%));
      }
    }

    &:active {
      background: color-mix(in srgb, var(--soft) 78%, var(--accent) 22%);
    }

    &:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: -3px;

      .arrow {
        --arrow-scale: 1.3;
      }
    }
  }

  .item-list {
    margin: 0;
    padding: 10px 18px 12px 40px;
    color: #3f4652;

    li {
      margin: 6px 0;
      line-height: 1.65;
    }
  }
}

.status {
  font-weight: 600;
  white-space: nowrap;
  cursor: help;

  &.is-done {
    color: #2f9e44;
  }

  &.is-missing {
    color: #e03131;
  }

  &.is-bug {
    color: #e67700;
  }
}

.scene {
  word-break: break-word;
}

.item-desc {
  display: block;
  margin-top: 3px;
  color: #8a94a6;
  font-size: 0.74rem;
  line-height: 1.45;
}

.item-notes {
  display: grid;
  gap: 4px;
  margin: 5px 0 0;
  padding: 7px 9px;
  border-radius: 8px;
  background: #f8fafc;
  list-style: none;

  li {
    display: grid;
    grid-template-columns: 62px 1fr;
    gap: 8px;
    align-items: baseline;
    font-size: 0.74rem;
    line-height: 1.5;
  }
}

.item-note-label {
  font-weight: 600;
  white-space: nowrap;
}

.item-note-text {
  color: #5b6472;
}

.item-name {
  margin-right: 6px;
  color: #1f2d3d;
  font-weight: 400;
}

.item-location {
  color: #7a828e;
  font-size: 0.84rem;
}

.act-tag {
  display: inline-block;
  margin-left: 7px;
  padding: 0 5px;
  border-radius: 4px;
  background: #fff3e0;
  color: #b45309;
  font-size: 0.72rem;
  font-weight: 600;
  line-height: 1.6;
  vertical-align: 1px;
  white-space: nowrap;
}

.no-map-tag {
  display: inline-block;
  margin-left: 7px;
  padding: 0 5px;
  border-radius: 4px;
  background: #f1f3f5;
  color: #6b7280;
  font-size: 0.72rem;
  line-height: 1.6;
  vertical-align: 1px;
  white-space: nowrap;
}
</style>
