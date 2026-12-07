<script setup>
import { NModal } from 'naive-ui'

defineProps({
  show: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['update:show'])
</script>

<template>
  <n-modal
    :show="show"
    preset="card"
    class="legal-modal"
    title="声明与引用"
    :bordered="false"
    style="width: min(680px, calc(100vw - 32px))"
    @update:show="$emit('update:show', $event)"
  >
    <div class="legal-body">
      <p class="legal-intro">
        本工具是非官方粉丝项目，与 Team Cherry 无关。《空洞骑士》与《空洞骑士：丝之歌》的
        名称、场景、地图与相关素材版权归 Team Cherry 所有。
      </p>

      <section>
        <h4>空洞骑士存档编辑器</h4>
        <p>
          基于
          <a href="https://github.com/bloodorca/hollow" target="_blank" rel="noopener noreferrer">
            bloodorca/hollow
          </a>
          重写 UI。存档只在浏览器本地解析和修改，不会上传到服务器。
        </p>
      </section>

      <section>
        <h4>丝之歌收集品解析</h4>
        <p>
          收集品数据、判定方式与解析逻辑来自
          <a
            href="https://github.com/rainincat/rainincat.github.io"
            target="_blank"
            rel="noopener noreferrer"
          >
            rainincat/rainincat.github.io
          </a>
          （作者：rainincat；在线站点：
          <a href="https://rainincat.github.io/" target="_blank" rel="noopener noreferrer">
            rainincat.github.io
          </a>
          ）。原项目未声明开源许可证，本项目保留原作者署名与原项目地址。
        </p>
      </section>

      <section>
        <h4>丝之歌地图</h4>
        <p>
          地图底图由
          <a
            href="https://github.com/betorzdev/pharloom-calculator"
            target="_blank"
            rel="noopener noreferrer"
          >
            betorzdev/pharloom-calculator
          </a>
          提供的游戏地图瓦片按原坐标合成；收集品点位来自该项目的
          <code>js/spots.js</code>。
        </p>
        <p>
          该项目代码与数据采用 MIT License（Copyright (c) 2026 Albert / betorzdev）。
          游戏地图瓦片、场景、名称与相关素材版权归 Team Cherry 所有，仅用于非商业粉丝工具。
        </p>
      </section>

      <section>
        <h4>技能、能力与纹章数据</h4>
        <p>
          存档字段与内部名称参考
          <a
            href="https://github.com/Br3zzly/silksong-completionist"
            target="_blank"
            rel="noopener noreferrer"
          >
            Br3zzly/silksong-completionist
          </a>
          （MIT License）。技能分类、位置与效果参考
          <a
            href="https://www.gamersky.com/handbook/202509/2022285.shtml"
            target="_blank"
            rel="noopener noreferrer"
          >
            游民星空全收集攻略
          </a>
          、
          <a
            href="https://mapgenie.io/hollow-knight-silksong/maps/pharloom"
            target="_blank"
            rel="noopener noreferrer"
          >
            Mapgenie
          </a>
          与
          <a href="https://hkss.huijiwiki.com/" target="_blank" rel="noopener noreferrer">
            空洞骑士 &amp; 丝之歌中文维基
          </a>
          ，按本项目的数据结构重新整理。
        </p>
      </section>

      <section>
        <h4>文件与隐私</h4>
        <p>
          所有存档只在浏览器本地读取和写入，不会上传。使用 File System Access API
          时，浏览器只会把读写权限授予你主动选择的本地文件；上次文件的句柄保存在浏览器本地，
          用于下次快速打开。
        </p>
      </section>

      <p class="legal-foot">
        完整第三方许可与版权说明见仓库中的
        <a
          href="https://github.com/Littlearphone/hollow/blob/master/THIRD-PARTY-NOTICES.md"
          target="_blank"
          rel="noopener noreferrer"
        >
          THIRD-PARTY-NOTICES.md
        </a>
        。
      </p>
    </div>
  </n-modal>
</template>

<style scoped lang="scss">
.legal-body {
  max-height: min(68vh, 640px);
  padding-right: 4px;
  overflow-y: auto;
  color: #4b5563;
  font-size: 0.84rem;
  line-height: 1.8;

  section {
    margin-top: 14px;
    padding-top: 12px;
    border-top: 1px solid #eef1f5;

    &:first-of-type {
      margin-top: 12px;
      padding-top: 0;
      border-top: none;
    }
  }

  h4 {
    margin: 0 0 4px;
    color: #1f2d3d;
    font-size: 0.9rem;
  }

  p {
    margin: 0 0 6px;
  }

  a {
    color: royalblue;
    word-break: break-all;
  }

  code {
    padding: 1px 5px;
    border-radius: 4px;
    background: #f0f2f5;
    font-size: 0.78rem;
  }
}

.legal-intro {
  margin: 0;
  color: #374151;
}

.legal-foot {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid #eef1f5;
  color: #8a94a6;
  font-size: 0.76rem;
}
</style>
