<script setup>
import { ref, watch } from 'vue'
import { NButton, NInput, NSelect, useMessage } from 'naive-ui'
import { useFileStore } from '@/stores/files.js'
import { useStateStore } from '@/stores/state.js'
import { Decode, DownloadData, Hash } from '@/utils/functions.js'

const message = useMessage()
const switchMode = ref('')
const stateStore = useStateStore()
const files = useFileStore()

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
    message.error('无法解析该存档，请确认文件类型是否正确。')
    console.warn(error)
  }
}

async function writeFile(contents) {
  const writable = await stateStore.handle.createWritable()
  await writable.write(contents)
  await writable.close()
}

async function handleSaveFile() {
  try {
    await writeFile(stateStore.generateSave(switchMode.value))
    message.success('存档已保存')
  } catch (error) {
    message.error('保存存档失败，请重新授权文件写入权限。')
    console.warn(error)
  }
}

function handleFileClick() {
  files.pickFile('editor')
}

function downloadSwitchSave() {
  DownloadData(stateStore.generateSave(), stateStore.gameFileName)
}

function downloadSteamSave() {
  DownloadData(stateStore.generateSave('Switch'), stateStore.gameFileName)
}

const options = [
  {
    label: 'Steam存档',
    value: '',
  },
  {
    label: 'Switch存档',
    value: 'Switch',
  },
]

window.$message = useMessage()
</script>

<template>
  <div class="select-save-wrapper">
    <n-select v-model:value="switchMode" :options="options" />
    <n-button v-if="!stateStore.editing" id="file-button" @click="handleFileClick">
      选择存档
    </n-button>
    <n-button
      v-if="stateStore.fsApi && stateStore.handle"
      type="primary"
      id="save-button"
      @click="handleSaveFile"
    >
      保存存档
    </n-button>
  </div>

  <div id="editor-wrapper" v-if="stateStore.editing">
    <span id="editor-name">{{ stateStore.gameFileName }}</span>
    <n-input
      id="editor"
      type="textarea"
      :resizable="false"
      spellcheck="false"
      v-model:value="stateStore.gameFile"
    />
    <div id="editor-buttons">
      <n-button @click="stateStore.resetEditor">恢复为修改前存档</n-button>
      <n-button type="primary" @click="downloadSwitchSave">下载存档 (Switch)</n-button>
      <n-button type="primary" @click="downloadSteamSave">下载存档 (Steam)</n-button>
    </div>
  </div>
</template>

<style scoped lang="scss">
#editor-wrapper {
  height: calc(100% - 50px);

  #editor {
    height: calc(100% - 75px);
  }
}

.n-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;

  ::v-deep(.n-empty__extra) {
    display: flex;
    align-items: center;
  }
}
</style>
