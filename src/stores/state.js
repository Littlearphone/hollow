import { computed, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import HistoryData from '@/utils/history.js'
import { Encode } from '@/utils/functions.js'

export const useStateStore = defineStore('state', () => {
  const fsApi = shallowRef('showOpenFilePicker' in self)
  const handle = shallowRef()
  const history = new HistoryData()
  const historyRevision = shallowRef(0)
  history.onChange = () => {
    historyRevision.value++
  }
  const editing = shallowRef()
  const gameFile = shallowRef()
  const gameFileName = shallowRef()
  const gameFileOriginal = shallowRef()
  const gameFileSaved = shallowRef()

  const dirty = computed(() => gameFile.value !== gameFileSaved.value)
  const snapshotList = computed(() => {
    // history.list 是普通数组，用 revision 触发快照列表更新
    void historyRevision.value
    return history.list
  })

  function startEditing() {
    editing.value = true
  }

  function loadGameFile(item) {
    const jsonString = JSON.stringify(JSON.parse(item.jsonString), undefined, 2)
    gameFileName.value = item.name || item.fileName
    gameFileOriginal.value = jsonString
    gameFileSaved.value = jsonString
    gameFile.value = jsonString
    startEditing()
  }

  function resetEditor() {
    gameFile.value = gameFileOriginal.value
  }

  function commitSave() {
    gameFileSaved.value = gameFile.value
  }

  function setHandle(h) {
    handle.value = h
  }

  function generateSave(mode) {
    try {
      const data = JSON.stringify(JSON.parse(gameFile.value))
      return mode ? data : Encode(data)
    } catch (err) {
      window.$message.error('生成存档失败，请检查存档内容是否正确')
    }
  }

  return {
    fsApi,
    handle,
    history,
    editing,
    gameFile,
    gameFileName,
    dirty,
    snapshotList,
    generateSave,
    setHandle,
    loadGameFile,
    resetEditor,
    commitSave,
  }
})
