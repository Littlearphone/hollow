<script setup>
import { computed } from 'vue'
import { NButton, NIcon, NList, NListItem, NTag, useMessage } from 'naive-ui'
import { useStateStore } from '@/stores/state.js'
import { useFileStore } from '@/stores/files.js'
import { HumanTime } from '@/utils/functions.js'
import Edit from '@/icons/Edit.vue'
import Delete from '@/icons/Delete.vue'

const stateStore = useStateStore()
const files = useFileStore()
const message = useMessage()

const localFiles = computed(() => files.recent.editor)

function handleClick(item) {
  stateStore.loadGameFile(item)
  stateStore.setCurrentTab('editor')
}

function handleContextMenu(e, item) {
  // stateStore.history.removeFromHistory(item.hash)
  // stateStore.history.syncToLocalStorage()
  e.preventDefault()
}

async function syncLocal(index) {
  const result = await files.openRecent('editor', index)
  if (result.ok) {
    message.success('已从磁盘读取最新存档')
    return
  }
  message.warning(
    result.reason === 'denied'
      ? '没有获得读取权限，请重新选择存档文件'
      : '找不到这个本地存档，请重新选择文件',
  )
}
</script>
<template>
  <div id="history">
    <section class="history-section">
      <h3>本地存档</h3>
      <p class="history-note">
        这里保存的是浏览器文件句柄，不是存档副本。点击「同步最新」只会触发一次授权确认，随后直接读取磁盘上的当前内容。
      </p>
      <n-list v-if="localFiles.length" bordered>
        <n-list-item v-for="(item, index) in localFiles" :key="`${item.name}-${item.time}`" class="history-local-item">
          <div class="history-item-text">
            <div class="history-keys">
              <div class="history-name">{{ item.name }}</div>
            </div>
            <div class="history-date">{{ HumanTime(new Date(item.time)) }}</div>
          </div>
          <n-button size="small" type="primary" @click="syncLocal(index)">
            同步最新
          </n-button>
        </n-list-item>
      </n-list>
      <p v-else class="history-empty">
        还没有记录本地文件。通过「选择存档」或把存档拖入窗口后，这里会保存可再次同步的文件句柄。
      </p>
    </section>

    <section class="history-section">
      <h3>内容快照</h3>
      <p class="history-note">
        这些是打开存档时保存的内容副本，只用于临时回看，不能写回原文件。
      </p>
      <n-list v-if="stateStore.history.list.length" bordered>
        <n-list-item
          :key="item.hash"
          class="history-item"
          v-for="item in stateStore.history.list"
        >
          <div class="history-item-text">
            <div class="history-keys">
              <div class="history-name">{{ item.fileName }}</div>
              <n-tag size="small" type="primary" class="history-hash">
                {{ item.hash }}
              </n-tag>
            </div>
            <div class="history-date">{{ HumanTime(item.date) }}</div>
          </div>
          <div class="history-item-actions">
            <n-button circle quaternary title="从内容快照打开" aria-label="从内容快照打开" @click="handleClick(item)">
              <template #icon>
                <n-icon>
                  <Edit />
                </n-icon>
              </template>
            </n-button>
            <n-button circle quaternary title="删除快照" aria-label="删除快照" @click="handleContextMenu($event, item)">
              <template #icon>
                <n-icon>
                  <Delete />
                </n-icon>
              </template>
            </n-button>
          </div>
        </n-list-item>
      </n-list>
      <p v-else class="history-empty">还没有内容快照。</p>
    </section>
  </div>
</template>
<style scoped lang="scss">
#history {
  margin: 10px 0;
  display: grid;
  gap: 22px;

  .history-section {
    display: grid;
    gap: 8px;
  }

  h3 {
    margin: 0;
    color: #1f2d3d;
    font-size: 1rem;
  }

  .history-note,
  .history-empty {
    margin: 0;
    color: #777;
    font-size: 0.84rem;
    line-height: 1.5;
  }

  .history-empty {
    padding: 10px 0;
  }

  & > ul {
    padding: 0;
    display: grid;
    margin: 10px 0 0;
    list-style: none;
  }

  ::v-deep(.history-local-item .n-list-item__main) {
    display: flex;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
  }

  ::v-deep(.history-item) {
    padding: 8px 12px;
    user-select: none;
    background-color: white;

    &:hover {
      cursor: pointer;
      background-color: #eee;
    }

    &:active {
      background-color: #ddd;
    }

    .n-list-item__main {
      display: flex;
      align-items: center;
      justify-content: space-between;

      .history-item-text {
        .history-keys {
          gap: 8px;
          display: flex;
          align-items: center;

          .history-name {
            color: royalblue;
            font-size: 1.2em;
          }
        }

        .history-date {
          font-size: 0.8em;
        }
      }

      .history-item-actions {

      }
    }
  }
}
</style>
