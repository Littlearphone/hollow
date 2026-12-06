import { defineStore } from 'pinia'
import { reactive, ref, shallowRef } from 'vue'
import { getStoredHandle, setStoredHandle } from '@/utils/fileHandleDb.js'

const TOOLS = ['editor', 'silksong']

function pickFileFallback() {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.dat,.json,.txt'
    input.style.display = 'none'
    const cleanup = () => input.remove()
    input.addEventListener(
      'change',
      () => {
        const file = input.files?.[0] || null
        cleanup()
        resolve(file)
      },
      { once: true },
    )
    input.addEventListener('cancel', cleanup, { once: true })
    document.body.appendChild(input)
    input.click()
  })
}

export const useFileStore = defineStore('files', () => {
  const activeTool = ref('editor')
  const request = shallowRef(null)
  const loaded = reactive({ editor: false, silksong: false })
  const loading = reactive({ editor: false, silksong: false })
  const names = reactive({ editor: '', silksong: '' })
  const handleNames = reactive({ editor: '', silksong: '' })
  const supportsFs = typeof window !== 'undefined' && 'showOpenFilePicker' in window

  // FileSystemFileHandle 不放进 Vue 的响应式代理里
  const handles = { editor: null, silksong: null }
  let sequence = 0

  function setActiveTool(tool) {
    if (TOOLS.includes(tool)) {
      activeTool.value = tool
    }
  }

  function requestFile(file, tool = activeTool.value, options = {}) {
    if (!file) return
    names[tool] = file.name
    loaded[tool] = false
    loading[tool] = true
    request.value = {
      id: ++sequence,
      tool,
      file,
      handle: options.handle || null,
      writable: Boolean(options.writable),
    }
  }

  function markLoaded(tool, name) {
    loaded[tool] = true
    loading[tool] = false
    if (name) names[tool] = name
  }

  function markFailed(tool) {
    loaded[tool] = false
    loading[tool] = false
  }

  async function rememberHandle(tool, handle, name) {
    handles[tool] = handle
    handleNames[tool] = name
    await setStoredHandle(tool, { handle, name })
  }

  async function loadStoredHandles() {
    for (const tool of TOOLS) {
      const record = await getStoredHandle(tool)
      if (record?.handle) {
        handles[tool] = record.handle
        handleNames[tool] = record.name || ''
      }
    }
  }

  async function pickFile(tool = activeTool.value) {
    if (supportsFs) {
      try {
        const [handle] = await window.showOpenFilePicker({
          multiple: false,
          types: [
            {
              description: '存档文件',
              accept: {
                'application/octet-stream': ['.dat', '.json', '.txt'],
              },
            },
          ],
        })
        if (!handle) return
        const file = await handle.getFile()
        await rememberHandle(tool, handle, file.name)
        requestFile(file, tool, { handle, writable: true })
      } catch (error) {
        if (error?.name !== 'AbortError') {
          console.warn('[files] 无法打开文件选择器', error)
        }
      }
      return
    }

    const file = await pickFileFallback()
    if (file) {
      requestFile(file, tool)
    }
  }

  async function openLast(tool = activeTool.value) {
    let record = handles[tool]
      ? { handle: handles[tool], name: handleNames[tool] }
      : await getStoredHandle(tool)

    if (!record?.handle) {
      return { ok: false, reason: 'missing' }
    }

    const handle = record.handle
    let writable = false

    try {
      if (tool === 'editor') {
        let permission = await handle.queryPermission({ mode: 'readwrite' })
        if (permission !== 'granted') {
          permission = await handle.requestPermission({ mode: 'readwrite' })
        }
        writable = permission === 'granted'
        if (!writable) {
          let readPermission = await handle.queryPermission({ mode: 'read' })
          if (readPermission !== 'granted') {
            readPermission = await handle.requestPermission({ mode: 'read' })
          }
          if (readPermission !== 'granted') {
            return { ok: false, reason: 'denied' }
          }
        }
      } else {
        let permission = await handle.queryPermission({ mode: 'read' })
        if (permission !== 'granted') {
          permission = await handle.requestPermission({ mode: 'read' })
        }
        if (permission !== 'granted') {
          return { ok: false, reason: 'denied' }
        }
      }
    } catch (error) {
      console.warn('[files] 无法获取上次存档的权限', error)
      return { ok: false, reason: 'denied' }
    }

    const file = await handle.getFile()
    handles[tool] = handle
    handleNames[tool] = record.name || file.name
    requestFile(file, tool, { handle, writable })
    return { ok: true }
  }

  return {
    activeTool,
    request,
    loaded,
    loading,
    names,
    handleNames,
    supportsFs,
    setActiveTool,
    requestFile,
    markLoaded,
    markFailed,
    loadStoredHandles,
    pickFile,
    openLast,
  }
})
