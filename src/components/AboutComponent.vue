<script setup>
import { NStep, NSteps } from 'naive-ui'
</script>
<template>
  <p class="description">
    该在线工具可用于修改【空洞骑士】游戏的存档文件，
    也可用于对 PC 存档和 Switch 存档进行互转。
    <br/>
    使用方法：
  </p>
  <n-steps vertical>
    <n-step title="首先备份你原来的存档 (尽量不要备份到存档原来的目录中)"/>
    <n-step>
      <template #title>
        把存档拖入窗口，或点击底部的文件提示选择存档
        <p>也可以在【编辑】窗口点击「选择存档」</p>
        <p>或者在【历史】窗口中选择上次的存档</p>
      </template>
    </n-step>
    <n-step title="通过 Ctrl+F 或 Cmd+F 搜索关键属性进行修改"/>
    <n-step title="保存修改后的存档（需浏览器支持）或下载编辑后的存档进行替换"/>
  </n-steps>
</template>
<style scoped lang="scss">
.description {
  margin-block: 16px;
}

.n-steps {
  margin-inline: 8px;
}
</style>
