<template>
  <section class="usage-card" aria-label="使用说明">
    <h3>使用说明</h3>
    <p class="usage-intro">
      该工具用于修改《空洞骑士》存档，也可在 Steam 与 Switch 存档之间互转。所有解析与修改都在本地浏览器中完成。
    </p>
    <ol class="usage-steps">
      <li><b>先备份原存档</b>，尽量不要备份到存档所在目录。</li>
      <li>在顶部选择存档格式，再点击选择框或把文件拖入窗口。</li>
      <li>用 Ctrl+F / Cmd+F 搜索要修改的属性，直接编辑 JSON。</li>
      <li>点击「保存存档」写回原文件，或下载后替换。</li>
    </ol>
    <p class="usage-note">
      Steam 存档是加密 .dat 文件，Switch 存档是明文 JSON；格式选择只影响读取和生成存档的方式。
    </p>
  </section>
</template>

<style scoped lang="scss">
.usage-card {
  margin-top: 16px;
  padding: 14px 18px 16px;
  border: 1px solid #e6e9ef;
  border-radius: 12px;
  background: #fff;
  color: #5b6472;
  font-size: 0.84rem;
  line-height: 1.65;

  h3 {
    margin: 0 0 6px;
    color: #1f2d3d;
    font-size: 0.92rem;
  }

  .usage-intro {
    margin: 0;
  }

  .usage-steps {
    display: grid;
    gap: 2px;
    margin: 8px 0 0;
    padding-left: 20px;
  }

  b {
    color: #b45309;
    font-weight: 600;
  }

  .usage-note {
    margin: 9px 0 0;
    padding-top: 8px;
    border-top: 1px dashed #e6e9ef;
    color: #8a94a6;
    font-size: 0.78rem;
  }
}
</style>
