<script setup>
import { computed } from 'vue'
import { NDropdown, useMessage } from 'naive-ui'
import { useFileStore } from '@/stores/files.js'

const emit = defineEmits(['open-legal'])
const files = useFileStore()
const message = useMessage()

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
const recentOptions = computed(() =>
  files.recent[activeTool.value].map((item, index) => ({
    label: item.name,
    key: index,
  })),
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

async function useRecent(key) {
  const result = await files.openRecent(activeTool.value, key)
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
      <n-dropdown
        v-if="recentOptions.length"
        trigger="click"
        :options="recentOptions"
        @select="useRecent"
      >
        <button type="button" class="recent-button">
          最近文件
          <span aria-hidden="true">▾</span>
        </button>
      </n-dropdown>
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
