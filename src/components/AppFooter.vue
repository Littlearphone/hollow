<script setup>
import { computed, ref } from 'vue'
import { NPopconfirm, NPopover, useMessage } from 'naive-ui'
import { useFileStore } from '@/stores/files.js'
import { useStateStore } from '@/stores/state.js'
import { FormatDateTime, RelativeTime } from '@/utils/functions.js'

const emit = defineEmits(['open-legal', 'open-editor'])
const files = useFileStore()
const stateStore = useStateStore()
const message = useMessage()

const historyOpen = ref(false)
const activeTool = computed(() => files.activeTool)
const name = computed(() => files.names[activeTool.value])
const lastName = computed(() => files.handleNames[activeTool.value])
const isLoaded = computed(() => files.loaded[activeTool.value])
const isLoading = computed(() => files.loading[activeTool.value])
const needsWritePermission = computed(
  () =>
    activeTool.value === 'editor' &&
    isLoaded.value &&
    files.hasHandle.editor &&
    !files.writable.editor,
)
const localFiles = computed(() => files.recent[activeTool.value])
const snapshots = computed(() =>
  activeTool.value === 'editor' ? stateStore.snapshotList : [],
)
const historyLabel = computed(() =>
  activeTool.value === 'editor' ? '最近与快照' : '最近文件',
)

async function pick() {
  await files.pickFile(activeTool.value)
}

async function useLast() {
  const result = await files.openLast(activeTool.value)
  if (result.ok) {
    if (activeTool.value === 'editor' && !result.writable) {
      message.warning('已打开存档，但没有获得写入权限')
    }
    return
  }
  message.warning(
    result.reason === 'denied'
      ? '没有获得读取权限，请重新选择存档文件'
      : '没有找到上次的存档，请重新选择文件',
  )
}

async function useRecent(index) {
  historyOpen.value = false
  const result = await files.openRecent(activeTool.value, index)
  if (result.ok) {
    if (activeTool.value === 'editor' && !result.writable) {
      message.warning('已打开存档，但没有获得写入权限')
    }
    return
  }
  message.warning(
    result.reason === 'denied'
      ? '没有获得读取权限，请重新选择存档文件'
      : '没有找到这个历史文件，请重新选择',
  )
}

function openSnapshot(item) {
  try {
    stateStore.setHandle(null)
    stateStore.loadGameFile(item)
    files.markSnapshotLoaded('editor', item.fileName)
    emit('open-editor')
    historyOpen.value = false
    message.success(`已从快照打开：${item.fileName}`)
  } catch (error) {
    message.error('这个内容快照无法解析，请选择其他记录')
    console.warn(error)
  }
}

function removeSnapshot(item) {
  stateStore.history.removeFromHistory(item.hash)
  stateStore.history.syncToLocalStorage()
  message.success('快照已删除')
}
</script>

<template>
  <footer class="app-footer">
    <div class="file-area">
      <button type="button" class="file-hint" @click="pick">
        <svg class="file-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path
            d="M12 16V4m0 0L7 9m5-5 5 5M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span class="file-text">
          <strong v-if="isLoading">正在读取 {{ name }}…</strong>
          <strong v-else-if="isLoaded">当前：{{ name }} <em>· 点击更换</em></strong>
          <strong v-else>把存档拖入窗口，或点击选择文件</strong>
          <small v-if="!isLoaded && !isLoading && lastName">上次：{{ lastName }}</small>
          <small v-else-if="!isLoaded && !isLoading">支持 .dat / .json / .txt，只在本地读取</small>
        </span>
      </button>
      <button
        v-if="needsWritePermission"
        type="button"
        class="last-button"
        @click="useLast"
      >
        授权写入
      </button>
      <button
        v-if="!isLoaded && !isLoading && lastName"
        type="button"
        class="last-button"
        @click="useLast"
      >
        打开上次存档
      </button>

      <n-popover
        v-model:show="historyOpen"
        trigger="click"
        placement="top-start"
        :show-arrow="false"
        :style="{ padding: 0, borderRadius: '10px', overflow: 'hidden' }"
      >
        <template #trigger>
          <button type="button" class="recent-button" :aria-expanded="historyOpen">
            {{ historyLabel }}
            <span aria-hidden="true">▾</span>
          </button>
        </template>

        <div class="history-panel">
          <section class="history-group">
            <header class="history-head">
              <strong>本地存档</strong>
              <span>点击直接读取</span>
            </header>

            <button
              v-for="(item, index) in localFiles"
              :key="`${item.name}-${item.time}`"
              type="button"
              class="history-row"
              @click="useRecent(index)"
            >
              <span class="row-main">
                <span class="row-name">{{ item.name }}</span>
                <span class="row-time">
                  {{ RelativeTime(item.time) }} · {{ FormatDateTime(item.time) }}
                </span>
              </span>
              <span class="row-action">打开</span>
            </button>

            <p v-if="!localFiles.length" class="history-empty">
              选择或拖入存档后，这里会记录可再次读取的文件。
            </p>
          </section>

          <section v-if="activeTool === 'editor'" class="history-group">
            <header class="history-head">
              <strong>内容快照</strong>
              <span>读取时自动保留</span>
            </header>

            <div
              v-for="item in snapshots"
              :key="item.hash"
              class="history-row is-snapshot"
            >
              <button type="button" class="snapshot-open" @click="openSnapshot(item)">
                <span class="row-main">
                  <span class="row-name">{{ item.fileName }}</span>
                  <span class="row-time">
                    {{ RelativeTime(item.date) }} · {{ FormatDateTime(item.date) }}
                  </span>
                </span>
                <span class="row-action">打开</span>
              </button>
              <n-popconfirm
                positive-text="删除"
                negative-text="取消"
                @positive-click="removeSnapshot(item)"
              >
                <template #trigger>
                  <button
                    type="button"
                    class="snapshot-delete"
                    title="删除快照"
                    aria-label="删除快照"
                  >
                    ×
                  </button>
                </template>
                删除这个内容快照？
              </n-popconfirm>
            </div>

            <p v-if="!snapshots.length" class="history-empty">
              打开存档后会自动保留一份内容快照，可随时回看。
            </p>
          </section>
        </div>
      </n-popover>
    </div>

    <button type="button" class="legal-link" @click="emit('open-legal')">
      声明与引用
    </button>
  </footer>
</template>

<style scoped lang="scss">
.app-footer {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  gap: 4px 16px;
  align-items: center;
  justify-content: space-between;
  min-height: 46px;
  padding: 5px 20px;
  border-top: 1px solid #e5e7eb;
  background: #fff;
  color: #6b7280;
  box-sizing: border-box;
}

.file-area {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 10px;
  align-items: center;
  min-width: 0;
}

.file-hint {
  display: flex;
  gap: 8px;
  align-items: center;
  min-width: 0;
  padding: 4px 6px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;

  &:hover {
    background: #f5f7fa;
    color: #374151;
  }
}

.file-icon {
  flex: none;
  color: royalblue;
}

.file-text {
  display: flex;
  flex-direction: row;
  gap: 8px;
  align-items: baseline;
  min-width: 0;
  line-height: 1.35;

  strong {
    overflow: hidden;
    color: #4b5563;
    font-size: 0.78rem;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  em {
    color: royalblue;
    font-style: normal;
    font-weight: 500;
  }

  small {
    overflow: hidden;
    color: #9aa3af;
    font-size: 0.68rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.last-button {
  padding: 3px 2px;
  border: none;
  background: transparent;
  color: royalblue;
  font: inherit;
  font-size: 0.72rem;
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    text-decoration: underline;
  }
}

.recent-button {
  display: inline-flex;
  gap: 3px;
  align-items: center;
  padding: 3px 4px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #6b7280;
  font: inherit;
  font-size: 0.72rem;
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    background: #f5f7fa;
    color: royalblue;
  }

  span {
    font-size: 0.62rem;
  }
}

.history-panel {
  width: 340px;
  max-width: calc(100vw - 24px);
  max-height: min(420px, 60vh);
  padding: 6px 8px;
  overflow-x: hidden;
  overflow-y: auto;
  border-radius: 10px;
  background: #fff;
  box-sizing: border-box;
}

.history-group {
  display: grid;
  gap: 2px;
  padding: 2px 0;

  & + & {
    margin-top: 4px;
    border-top: 1px solid #eef0f4;
  }
}

.history-head {
  display: flex;
  gap: 8px;
  align-items: baseline;
  justify-content: space-between;
  padding: 6px 8px;
  box-sizing: border-box;

  strong {
    color: #374151;
    font-size: 0.78rem;
  }

  span {
    color: #9aa3af;
    font-size: 0.7rem;
  }
}

.history-row {
  display: flex;
  width: 100%;
  gap: 8px;
  align-items: center;
  padding: 6px 8px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  box-sizing: border-box;

  &:hover {
    background: #f2f5fa;
  }
}

.row-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.row-name {
  overflow: hidden;
  color: #4b5563;
  font-size: 0.78rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.row-time {
  color: #9aa3af;
  font-size: 0.7rem;
}

.row-action {
  flex: none;
  color: royalblue;
  font-size: 0.7rem;
  opacity: 0.55;
  transition: opacity 0.15s ease;
}

.history-row:hover .row-action {
  opacity: 1;
}

.history-row.is-snapshot {
  cursor: default;

  &:hover {
    background: #f2f5fa;
  }
}

.snapshot-open {
  display: flex;
  flex: 1;
  gap: 8px;
  align-items: center;
  min-width: 0;
  padding: 0;
  border: none;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  box-sizing: border-box;
}

.snapshot-delete {
  flex: none;
  width: 22px;
  height: 22px;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #9aa3af;
  font-size: 0.9rem;
  line-height: 1;
  opacity: 0.7;
  cursor: pointer;

  &:hover {
    background: #fee2e2;
    color: #dc2626;
    opacity: 1;
  }
}

.history-empty {
  margin: 2px 8px 6px;
  color: #9aa3af;
  font-size: 0.72rem;
  line-height: 1.5;
}

@media (max-width: 640px) {
  .history-panel {
    width: min(340px, calc(100vw - 80px));
    max-width: none;
  }
}

.legal-link {
  flex: none;
  padding: 4px 6px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #7a828e;
  font: inherit;
  font-size: 0.74rem;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;

  &:hover {
    background: #f5f7fa;
    color: royalblue;
  }
}

@media (max-width: 560px) {
  .app-footer {
    padding-inline: 12px;
  }

  .file-text small {
    display: none;
  }
}
</style>
