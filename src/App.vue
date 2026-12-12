<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { NConfigProvider, NMessageProvider } from 'naive-ui'
import AppFooter from '@/components/AppFooter.vue'
import HollowEditor from '@/components/HollowEditor.vue'
import LegalModal from '@/components/LegalModal.vue'
import SilksongComponent from '@/components/SilksongComponent.vue'
import SpeedrunComponent from '@/components/SpeedrunEditor.vue'
import { useFileStore } from '@/stores/files.js'

/**
 * js 文件下使用这个做类型提示
 * @type import('naive-ui').GlobalThemeOverrides
 */
const themeOverrides = {
  common: {
    primaryColor: 'royalblue',
    primaryColorHover: 'royalblue',
  },
}

const TOOL_NAMES = {
  editor: '存档编辑',
  silksong: '丝之歌收集品',
  speedrun: '5小时速通',
}

const files = useFileStore()
const activeTool = ref(readInitialTool())
const legalOpen = ref(false)
const draggingFile = ref(false)
let dragDepth = 0

const activeToolName = computed(() => TOOL_NAMES[activeTool.value])

watch(
  activeTool,
  (value) => {
    files.setActiveTool(value)
    syncToolToUrl(value)
  },
  { immediate: true },
)

onMounted(() => {
  files.loadStoredHandles()
  window.addEventListener('dragenter', onDragEnter)
  window.addEventListener('dragover', onDragOver)
  window.addEventListener('dragleave', onDragLeave)
  window.addEventListener('dragend', resetDrag)
  window.addEventListener('drop', onDrop)
})

onBeforeUnmount(() => {
  window.removeEventListener('dragenter', onDragEnter)
  window.removeEventListener('dragover', onDragOver)
  window.removeEventListener('dragleave', onDragLeave)
  window.removeEventListener('dragend', resetDrag)
  window.removeEventListener('drop', onDrop)
})

function readInitialTool() {
  const tab = new URLSearchParams(window.location.search).get('tab')
  if (tab === 'silksong') return 'silksong'
  if (tab === 'speedrun') return 'speedrun'
  return 'editor'
}

function syncToolToUrl(value) {
  const url = new URL(window.location.href)
  if (value === 'silksong' || value === 'speedrun') {
    url.searchParams.set('tab', value)
  } else {
    url.searchParams.delete('tab')
  }
  window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
}

function hasFiles(event) {
  return Array.from(event.dataTransfer?.types || []).includes('Files')
}

function onDragEnter(event) {
  if (!hasFiles(event)) return
  event.preventDefault()
  dragDepth++
  draggingFile.value = true
}

function onDragOver(event) {
  if (!hasFiles(event)) return
  event.preventDefault()
}

function onDragLeave() {
  if (dragDepth === 0) return
  dragDepth = Math.max(0, dragDepth - 1)
  if (dragDepth === 0) {
    draggingFile.value = false
  }
}

function resetDrag() {
  dragDepth = 0
  draggingFile.value = false
}

async function onDrop(event) {
  const file = event.dataTransfer?.files?.[0]
  if (!file) return
  event.preventDefault()
  resetDrag()

  let handle = null
  const item = event.dataTransfer?.items?.[0]
  if (item?.getAsFileSystemHandle) {
    try {
      const droppedHandle = await item.getAsFileSystemHandle()
      if (droppedHandle?.kind === 'file') {
        handle = droppedHandle
      }
    } catch (error) {
      console.warn('[files] 拖入文件无法获取句柄，刷新后需要重新选择', error)
    }
  }

  await files.importDroppedFile(file, handle)
}
</script>

<template>
  <n-config-provider :theme-overrides="themeOverrides">
    <n-message-provider>
      <div class="app-shell">
        <header class="app-header">
          <div class="brand">
            <span class="brand-mark" aria-hidden="true">H</span>
            <span class="brand-text">
              <strong>空洞骑士 · 丝之歌</strong>
              <small>SAVE TOOLKIT</small>
            </span>
          </div>

          <nav class="tool-nav" role="tablist" aria-label="工具">
            <button
              type="button"
              class="tool-tab"
              :class="{ 'is-active': activeTool === 'editor' }"
              role="tab"
              :aria-selected="activeTool === 'editor'"
              @click="activeTool = 'editor'"
            >
              存档编辑
            </button>
            <button
              type="button"
              class="tool-tab"
              :class="{ 'is-active': activeTool === 'silksong' }"
              role="tab"
              :aria-selected="activeTool === 'silksong'"
              @click="activeTool = 'silksong'"
            >
              丝之歌收集品
            </button>
            <button
              type="button"
              class="tool-tab"
              :class="{ 'is-active': activeTool === 'speedrun' }"
              role="tab"
              :aria-selected="activeTool === 'speedrun'"
              @click="activeTool = 'speedrun'"
            >
              5小时速通
            </button>
          </nav>

          <div class="header-fill" />
        </header>

        <main class="app-main">
          <section
            v-show="activeTool === 'editor'"
            class="tool-pane editor-pane"
            role="tabpanel"
            aria-label="存档编辑"
          >
            <HollowEditor />
          </section>

          <section
            v-show="activeTool === 'silksong'"
            class="tool-pane silksong-pane"
            role="tabpanel"
            aria-label="丝之歌收集品"
          >
            <SilksongComponent />
          </section>

          <section
            v-show="activeTool === 'speedrun'"
            class="tool-pane speedrun-pane"
            role="tabpanel"
            aria-label="速通路线"
          >
            <SpeedrunComponent />
          </section>
        </main>

        <AppFooter
          v-if="activeTool !== 'speedrun'"
          @open-legal="legalOpen = true"
          @open-editor="activeTool = 'editor'"
        />
      </div>

      <LegalModal v-model:show="legalOpen" />

      <div v-if="draggingFile" class="drop-overlay">
        <div class="drop-card">
          <strong>松开鼠标加载存档</strong>
          <span>将加载到「{{ activeToolName }}」</span>
        </div>
      </div>
    </n-message-provider>
  </n-config-provider>
</template>

<style scoped lang="scss">
.n-config-provider {
  height: 100%;
}

.app-shell {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f8f9fa;
}

.app-header {
  display: flex;
  flex: none;
  align-items: stretch;
  height: 62px;
  padding: 0 20px;
  border-bottom: 1px solid #e4e7ed;
  background: #fff;
  box-sizing: border-box;
}

.brand {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-right: 28px;
  user-select: none;

  .brand-mark {
    display: grid;
    width: 32px;
    height: 32px;
    border-radius: 9px;
    background: royalblue;
    color: #fff;
    font-size: 1.05rem;
    font-weight: 700;
    place-items: center;
  }

  .brand-text {
    display: flex;
    flex-direction: column;
    line-height: 1.25;

    strong {
      color: #1f2d3d;
      font-size: 0.94rem;
      font-weight: 700;
    }

    small {
      color: #8a94a6;
      font-size: 0.68rem;
      letter-spacing: 0.08em;
    }
  }
}

.tool-nav {
  display: flex;
  align-items: stretch;
  gap: 2px;
}

.tool-tab {
  display: flex;
  align-items: center;
  padding: 0 16px;
  border: none;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: #5b6472;
  font: inherit;
  font-size: 0.9rem;
  cursor: pointer;
  transition:
    color 0.15s ease,
    border-color 0.15s ease;

  &:hover {
    color: royalblue;
  }

  &.is-active {
    color: royalblue;
    border-bottom-color: royalblue;
    font-weight: 600;
  }

  &:focus-visible {
    outline: 2px solid royalblue;
    outline-offset: -6px;
  }
}

.header-fill {
  flex: 1;
}

.app-main {
  display: flex;
  flex: 1;
  min-height: 0;
}

.tool-pane {
  flex: 1;
  min-width: 0;
  height: 100%;
}

.editor-pane {
  padding: 14px 20px;
  box-sizing: border-box;
  overflow: hidden;
}

.silksong-pane {
  padding: 0 20px;
  box-sizing: border-box;
  overflow-y: auto;
}

.speedrun-pane {
  padding: 0 20px;
  box-sizing: border-box;
  overflow: hidden;
}

.drop-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  background: rgb(17 24 39 / 42%);
  backdrop-filter: blur(2px);
  pointer-events: none;
  place-items: center;
}

.drop-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 24px 34px;
  border: 2px dashed rgb(255 255 255 / 80%);
  border-radius: 16px;
  background: rgb(37 99 235 / 88%);
  box-shadow: 0 20px 60px rgb(0 0 0 / 30%);
  color: #fff;
  text-align: center;

  strong {
    font-size: 1.1rem;
  }

  span {
    color: rgb(255 255 255 / 78%);
    font-size: 0.82rem;
  }
}

@media (max-width: 640px) {
  .app-header {
    padding-inline: 12px;
  }

  .brand {
    margin-right: 12px;

    .brand-text {
      display: none;
    }
  }

  .tool-tab {
    padding-inline: 12px;
    font-size: 0.85rem;
  }

  .editor-pane {
    padding: 10px 12px;
  }

  .silksong-pane {
    padding: 0 12px;
  }
}
</style>
