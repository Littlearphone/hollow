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
    class="usage-modal"
    title="使用说明与常见问题"
    :bordered="false"
    style="width: min(640px, calc(100vw - 32px))"
    @update:show="$emit('update:show', $event)"
  >
    <div class="usage-body">
      <section>
        <h4>丝之歌存档路径</h4>
        <p>
          Steam（Windows）：
          <code>%userprofile%/AppData/LocalLow/Team Cherry/Hollow Knight Silksong/{一串数字}/user1.dat</code>
        </p>
      </section>

      <section>
        <h4>【解析异常】</h4>
        <p>先确认是否拖错文件（比如把前作的存档拖进来了）。</p>
        <p>
          只支持 user1~4.dat 文件，对应 1~4 号存档；其它如
          <code>user1_1.0.28891.dat</code> 不是最新存档。
        </p>
        <p>
          部分系统（如 Switch）的存档不加密，复制存档并把后缀改成 json 即可解析；
          部分系统（如 XGP）的存档名称是乱码，复制一份并把名称改为 user1.dat 即可。
        </p>
      </section>

      <section>
        <h4>【疑似BUG】</h4>
        <p>
          表示可能是非正常流程获取（比如在小偷处购买），也可能是卡 bug 导致永久丢失。
          如果面具或丝轴中出现【疑似BUG】，请先计算实际拥有数量，确认是否真的丢失。
        </p>
      </section>

      <section>
        <h4>【完成度】</h4>
        <p>
          与完成度直接相关的只有面具碎片（5%）和丝轴碎片（9%）。
          其余完成度相关物品可直接使用小黑盒存档解析。
        </p>
        <p>
          本工具只查游戏中不能直接定位的物品（面具、丝轴、纪念盒、金属、苔莓），
          或定位比较麻烦的（跳蚤需花费念珠，古董需回钟心镇确认）。
        </p>
      </section>

      <section>
        <h4>地图点位</h4>
        <p>
          地图只显示未收集点位；同一位置有多个项目时会合并成带数字的图钉。
          点击图钉可以查看折叠列表里的场景说明。点位按房间中心或已知坐标校准。
        </p>
      </section>

      <section>
        <h4>技能与纹章统计</h4>
        <p>
          技能分为两类：灵丝技能 6 个；技能/能力 7 个（疾风步、蛛攀术、织忆弦针、蓄力斩、飞针冲刺、灵丝升腾、风灵谣）。
          纹章只统计 6 个可获取纹章；猎手纹章初始拥有，不计入收集，也不单独标地图点。
        </p>
      </section>

      <section>
        <h4>100%核对模式</h4>
        <p>
          打开「100%核对」后，只显示计入游戏完成度的条目，共 124 项：面具、丝轴、丝之心、灵丝技能、技能、纹章、银针、工具袋、制作匣、51 个计分工具和永绽花。
          制造金属、忆境纪念盒、苔莓、跳蚤、古董以及储液针管、陷阱设置器不计入 100% 核对。
        </p>
      </section>

      <section>
        <h4>状态筛选</h4>
        <p>
          列表顶部的【已完成】【未完成】【疑似BUG】都可以点击，用来显示或隐藏对应状态的条目。
          「疑似BUG」表示场景标记与存档状态不一致，可能需要进游戏核对，不是必然出错。
        </p>
      </section>

      <section>
        <h4>第三幕限定内容</h4>
        <p>
          部分收集品、技能和纹章只能在第三幕获得，列表和地图泡泡会显示「第三幕」标签。
          地图侧栏的「隐藏第三幕内容」可以一键隐藏这些点位；再次点击恢复显示。
        </p>
      </section>

      <section>
        <h4>文件与隐私</h4>
        <p>本页只读解析，不会修改或上传你的存档，文件只在浏览器本地读取。</p>
      </section>
    </div>
  </n-modal>
</template>

<style scoped lang="scss">
.usage-body {
  max-height: min(70vh, 620px);
  padding-right: 4px;
  overflow-y: auto;
  color: #4b5563;
  font-size: 0.84rem;
  line-height: 1.8;

  section {
    margin-top: 14px;
    padding-top: 12px;
    border-top: 1px solid #eef1f5;

    &:first-child {
      margin-top: 0;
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

  code {
    padding: 1px 5px;
    border-radius: 4px;
    background: #f0f2f5;
    font-size: 0.78rem;
    word-break: break-all;
  }
}
</style>
