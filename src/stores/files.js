import { defineStore } from 'pinia'
import { reactive, ref, shallowRef } from 'vue'
import { getStoredHandle, setStoredHandle } from '@/utils/fileHandleDb.js'

const TOOLS = ['editor', 'silksong']
const RECENT_LIMIT = 6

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
  const recent = reactive({ editor: [], silksong: [] })
  const writable = reactive({ editor: false, silksong: false })
  const hasHandle = reactive({ editor: false, silksong: false })
  const supportsFs = typeof window !== 'undefined' && 'showOpenFilePicker' in window

  // FileSystemFileHandle 不放进 Vue 的响应式代理里
  const handles = { editor: null, silksong: null }
  const recentHandles = { editor: [], silksong: [] }
  // 读取失败时回滚到上一个已加载文件的界面状态
  const previous = { editor: null, silksong: null }
  let sequence = 0

  function setActiveTool(tool) {
    if (TOOLS.includes(tool)) {
      activeTool.value = tool
    }
  }

  function requestFile(file, tool = activeTool.value, options = {}) {
    if (!file) return
    previous[tool] = {
      name: names[tool],
      loaded: loaded[tool],
      writable: writable[tool],
      hasHandle: hasHandle[tool],
    }
    names[tool] = file.name
    loaded[tool] = false
    loading[tool] = true
    writable[tool] = Boolean(options.writable)
    hasHandle[tool] = Boolean(options.handle)
    request.value = {
      id: ++sequence,
      tool,
      file,
      handle: options.handle || null,
      writable: Boolean(options.writable),
    }
  }

  function markLoaded(tool, name) {
    previous[tool] = null
    loaded[tool] = true
    loading[tool] = false
    if (name) names[tool] = name
  }

  function markFailed(tool) {
    const before = previous[tool]
    previous[tool] = null
    loading[tool] = false

    if (before?.loaded) {
      names[tool] = before.name
      loaded[tool] = true
      writable[tool] = before.writable
      hasHandle[tool] = before.hasHandle
      return
    }

    names[tool] = before?.name || ''
    loaded[tool] = false
  }

  function markSnapshotLoaded(tool, name) {
    previous[tool] = null
    names[tool] = name || '内容快照'
    loaded[tool] = true
    loading[tool] = false
    writable[tool] = false
    hasHandle[tool] = false
  }

  async function rememberHandle(tool, handle, name) {
    handles[tool] = handle
    handleNames[tool] = name

    const list = recentHandles[tool].filter((entry) => entry.name !== name)
    list.unshift({ handle, name, time: Date.now() })
    recentHandles[tool] = list.slice(0, RECENT_LIMIT)
    recent[tool] = recentHandles[tool].map(({ name: entryName, time }) => ({
      name: entryName,
      time,
    }))

    await Promise.all([
      setStoredHandle(tool, { handle, name }),
      setStoredHandle(`recent:${tool}`, recentHandles[tool]),
    ])
  }

  async function loadStoredHandles() {
    for (const tool of TOOLS) {
      const record = await getStoredHandle(tool)
      const storedRecent = await getStoredHandle(`recent:${tool}`)

      if (record?.handle) {
        handles[tool] = record.handle
        handleNames[tool] = record.name || ''
      }

      const list = Array.isArray(storedRecent)
        ? storedRecent.filter((entry) => entry?.handle).slice(0, RECENT_LIMIT)
        : []

      if (record?.handle && !list.some((entry) => entry.name === record.name)) {
        list.unshift({ handle: record.handle, name: record.name, time: Date.now() })
      }

      recentHandles[tool] = list.slice(0, RECENT_LIMIT)
      recent[tool] = recentHandles[tool].map(({ name, time }) => ({ name, time }))

      if (!handles[tool] && recentHandles[tool].length) {
        handles[tool] = recentHandles[tool][0].handle
        handleNames[tool] = recentHandles[tool][0].name
      }
    }
  }

  async function grantPermission(tool, handle) {
    let writable = false

    if (tool === 'editor') {
      try {
        let permission = await handle.queryPermission({ mode: 'readwrite' })
        if (permission !== 'granted') {
          permission = await handle.requestPermission({ mode: 'readwrite' })
        }
        if (permission === 'granted') {
          return { ok: true, writable: true }
        }
      } catch {
        // 浏览器可能不支持读写权限，继续尝试只读
      }
    }

    try {
      let permission = await handle.queryPermission({ mode: 'read' })
      if (permission !== 'granted') {
        permission = await handle.requestPermission({ mode: 'read' })
      }
      return { ok: permission === 'granted', writable }
    } catch (error) {
      console.warn('[files] 无法获取文件权限', error)
      return { ok: false, writable: false }
    }
  }

  async function openHandle(tool, handle, name) {
    const permission = await grantPermission(tool, handle)
    if (!permission.ok) {
      return { ok: false, reason: 'denied' }
    }

    const file = await handle.getFile()
    await rememberHandle(tool, handle, file.name || name)
    requestFile(file, tool, { handle, writable: permission.writable })
    return { ok: true, writable: permission.writable }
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
    const record = handles[tool]
      ? { handle: handles[tool], name: handleNames[tool] }
      : await getStoredHandle(tool)

    if (!record?.handle) {
      return { ok: false, reason: 'missing' }
    }
    return openHandle(tool, record.handle, record.name)
  }

  async function openRecent(tool = activeTool.value, index) {
    const entry = recentHandles[tool][index]
    if (!entry?.handle) {
      return { ok: false, reason: 'missing' }
    }
    return openHandle(tool, entry.handle, entry.name)
  }

  async function importDroppedFile(file, handle) {
    if (!file) return
    const tool = activeTool.value

    if (!handle) {
      requestFile(file, tool)
      return
    }

    // 拖入时不要弹出权限框阻塞解析：先记住句柄并读取文件。
    // 编辑器需要的写入权限在下次通过「打开上次存档 / 最近文件」时再申请。
    let writable = false
    try {
      writable = (await handle.queryPermission({ mode: 'readwrite' })) === 'granted'
    } catch {
      // 忽略；只读也能正常解析
    }

    await rememberHandle(tool, handle, file.name)
    requestFile(file, tool, { handle, writable })
  }

  return {
    activeTool,
    request,
    loaded,
    loading,
    names,
    handleNames,
    recent,
    writable,
    hasHandle,
    supportsFs,
    setActiveTool,
    requestFile,
    markLoaded,
    markFailed,
    markSnapshotLoaded,
    loadStoredHandles,
    pickFile,
    openLast,
    openRecent,
    importDroppedFile,
  }
})
