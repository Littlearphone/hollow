<script setup>
import { computed, ref, watch } from 'vue'
import { NAlert, NButton, NSelect, useMessage } from 'naive-ui'
import AboutComponent from '@/components/AboutComponent.vue'
import { useFileStore } from '@/stores/files.js'
import { useStateStore } from '@/stores/state.js'
import { Decode, DownloadData, Hash } from '@/utils/functions.js'

const message = useMessage()
const files = useFileStore()
const stateStore = useStateStore()

const switchMode = ref('')
const errorMessage = ref('')

const formatOptions = [
  { label: 'Steam 存档', value: '' },
  { label: 'Switch 存档', value: 'Switch' },
]

const formatHint = computed(() =>
  switchMode.value
    ? 'Switch 存档为明文 JSON，读取与下载都不加密'
    : 'Steam 存档为加密文件，读取与下载会自动解密 / 加密',
)

const canSave = computed(() => stateStore.fsApi && Boolean(stateStore.handle))
const needsWritePermission = computed(
  () => stateStore.editing && files.hasHandle.editor && !files.writable.editor,
)

watch(
  () => files.request?.id,
  () => {
    const request = files.request
    if (!request || request.tool !== 'editor') return
    loadFile(request)
  },
  { immediate: true },
)

async function loadFile(request) {
  const file = request.file
  errorMessage.value = ''

  try {
    const decrypted = switchMode.value
      ? await file.text()
      : Decode(new Uint8Array(await file.arrayBuffer()))
    const jsonString = JSON.stringify(JSON.parse(decrypted), undefined, 2)
    const hash = Hash(jsonString)

    stateStore.history.removeFromHistory(hash)
    stateStore.history.addToHistory(jsonString, file.name, hash)
    stateStore.history.syncToLocalStorage()
    stateStore.setHandle(request.writable && request.handle ? request.handle : null)
    stateStore.loadGameFile({ jsonString, name: file.name })
    files.markLoaded('editor', file.name)
  } catch (error) {
    files.markFailed('editor')
    errorMessage.value = `【${file.name}】读取失败：请确认顶部选择的存档格式与文件一致。`
    console.warn(error)
  }
}

async function writeFile(contents) {
  const writable = await stateStore.handle.createWritable()
  await writable.write(contents)
  await writable.close()
}

async function handleSaveFile() {
  if (!stateStore.handle) {
    message.warning('这个内容没有可写入的本地文件，请重新选择存档')
    return
  }

  try {
    const contents = stateStore.generateSave(switchMode.value)
    if (!contents) return
    await writeFile(contents)
    stateStore.commitSave()
    message.success('存档已保存')
  } catch (error) {
    message.error('保存存档失败，请重新授权文件写入权限。')
    console.warn(error)
  }
}

async function handleFileClick() {
  await files.pickFile('editor')
}

async function authorizeWrite() {
  const result = await files.openLast('editor')
  if (result.ok) {
    if (!result.writable) {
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

function downloadSteamSave() {
  const contents = stateStore.generateSave()
  if (contents) {
    DownloadData(contents, stateStore.gameFileName)
  }
}

function downloadSwitchSave() {
  const contents = stateStore.generateSave('Switch')
  if (contents) {
    DownloadData(contents, stateStore.gameFileName)
  }
}

window.$message = message
</script>

<template>
  <div class="save-editor">
    <div class="format-bar" :class="{ 'is-narrow': !stateStore.editing }">
      <div class="format-field">
        <span class="format-label">存档格式</span>
        <n-select
          v-model:value="switchMode"
          class="format-select"
          size="small"
          :options="formatOptions"
          aria-label="存档格式"
        />
        <span class="format-hint">{{ formatHint }}</span>
      </div>
      <div v-if="stateStore.editing" class="format-actions">
        <n-button size="small" @click="handleFileClick">更换存档</n-button>
        <n-button
          v-if="canSave"
          size="small"
          type="primary"
          @click="handleSaveFile"
        >
          保存存档
        </n-button>
        <n-button
          v-else-if="needsWritePermission"
          size="small"
          @click="authorizeWrite"
        >
          授权写入
        </n-button>
      </div>
    </div>

    <n-alert
      v-if="errorMessage"
      class="error-alert"
      :class="{ 'is-narrow': !stateStore.editing }"
      type="error"
      :bordered="false"
      closable
      @close="errorMessage = ''"
    >
      {{ errorMessage }}
    </n-alert>

    <div v-if="!stateStore.editing" class="start-area">
      <div
        class="upload-area"
        role="button"
        tabindex="0"
        @click="handleFileClick"
        @keydown.enter.prevent="handleFileClick"
        @keydown.space.prevent="handleFileClick"
      >
        <div class="upload-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="34" height="34">
            <path
              d="M12 16V4m0 0L7 9m5-5 5 5M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </div>
        <h3>{{ files.loading.editor ? '正在读取存档…' : '点击选择存档，或把文件拖入窗口' }}</h3>
        <p class="upload-sub">
          支持格式：.json、.dat、.txt · 当前按{{ switchMode ? ' Switch ' : ' Steam ' }}格式读取
        </p>
      </div>

      <p class="upload-note">
        读取后直接进入 JSON 编辑，修改只在本地浏览器中完成；也可以从底部「最近与快照」打开之前的内容。
      </p>

      <AboutComponent />
    </div>

    <div v-else class="editor-area">
      <div class="file-bar">
        <div class="file-info">
          <span class="file-name" :title="stateStore.gameFileName">{{ stateStore.gameFileName }}</span>
          <span class="file-chip">{{ switchMode ? 'Switch' : 'Steam' }}</span>
          <span v-if="stateStore.dirty" class="dirty-chip">已修改</span>
        </div>
        <div class="file-actions">
          <n-button size="small" @click="stateStore.resetEditor">恢复为修改前存档</n-button>
          <n-button size="small" @click="downloadSwitchSave">下载存档 (Switch)</n-button>
          <n-button size="small" @click="downloadSteamSave">下载存档 (Steam)</n-button>
        </div>
      </div>

      <textarea
        v-model="stateStore.gameFile"
        class="editor-textarea"
        spellcheck="false"
        aria-label="存档 JSON 内容"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
.save-editor {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  min-height: 0;
}

.format-bar {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  gap: 8px 16px;
  align-items: center;
  padding: 9px 14px;
  border: 1px solid #e6e9ef;
  border-radius: 12px;
  background: #fff;
  box-sizing: border-box;

  &.is-narrow {
    width: 100%;
    max-width: 920px;
    margin: 0 auto;
  }
}

.format-field {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  min-width: 0;
}

.format-label {
  color: #4b5563;
  font-size: 0.82rem;
  font-weight: 600;
  white-space: nowrap;
}

.format-select {
  width: 132px;
}

.format-hint {
  margin: 0;
  color: #8a94a6;
  font-size: 0.76rem;
  line-height: 1.4;
}

.format-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-left: auto;
}

.error-alert {
  flex: none;

  &.is-narrow {
    width: 100%;
    max-width: 920px;
    margin: 0 auto;
    box-sizing: border-box;
  }
}

.start-area {
  width: 100%;
  max-width: 920px;
  margin: 0 auto;
  padding: 2px 2px 24px;
  overflow-y: auto;
  box-sizing: border-box;
  flex: 1;
  min-height: 0;
}

.upload-area {
  margin-top: 4px;
  padding: 26px 20px;
  border: 2px dashed #c8ced8;
  border-radius: 12px;
  background: #fafbfc;
  text-align: center;
  cursor: pointer;
  outline: none;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease;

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

.upload-note {
  margin: 10px 4px 0;
  color: #8a94a6;
  font-size: 0.78rem;
  line-height: 1.55;
  text-align: center;
}

.editor-area {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
}

.file-bar {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  gap: 8px 12px;
  align-items: center;
  padding: 8px 12px;
  border: 1px solid #e6e9ef;
  border-radius: 10px;
  background: #fff;
  box-sizing: border-box;
}

.file-info {
  display: flex;
  gap: 8px;
  align-items: center;
  min-width: 0;
}

.file-name {
  max-width: 360px;
  overflow: hidden;
  color: #1f2d3d;
  font-size: 0.9rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-chip,
.dirty-chip {
  flex: none;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 600;
  line-height: 1.6;
}

.file-chip {
  background: #eef2ff;
  color: #3b5bdb;
}

.dirty-chip {
  background: #fff3e0;
  color: #b45309;
}

.file-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-left: auto;
}

.editor-textarea {
  flex: 1;
  width: 100%;
  min-height: 0;
  padding: 12px 14px;
  border: 1px solid #e6e9ef;
  border-radius: 10px;
  background: #fff;
  color: #2b3440;
  font-family: 'Cascadia Code', 'JetBrains Mono', Consolas, monospace;
  font-size: 13px;
  line-height: 1.6;
  resize: none;
  outline: none;
  box-sizing: border-box;
  tab-size: 2;
  transition: border-color 0.15s ease;

  &:focus {
    border-color: royalblue;
  }
}

@media (max-width: 640px) {
  .format-bar {
    padding: 8px 10px;
  }

  .format-actions {
    margin-left: 0;
  }

  .file-actions {
    margin-left: 0;
  }

  .file-name {
    max-width: 100%;
  }
}
</style>
