# Hollow

## https://littlearphone.github.io/hollow/

在线存档编辑器，基于 [bloodorca](https://github.com/bloodorca/hollow) 的项目重写了 UI。

支持 Switch 和 PC 存档互转，支持直接编辑并保存本地存档（需要浏览器支持以及用户授权）。

## 功能

顶部导航包含三个工具，底部另有一条通用文件栏：

1. **存档编辑**：单页完成存档格式选择、文件选择、JSON 编辑与保存/下载。支持 PC / Switch 存档互转；读取后直接进入编辑，修改只在本地完成。底部的「最近与快照」弹层会保留最近打开的本地存档与内容快照，显示相对时间，可重新打开或删除快照。
2. **丝之歌收集品**：解析《空洞骑士：丝之歌》存档，检查面具碎片、丝轴碎片、忆境纪念盒、制造金属、苔莓、跳蚤旅团、古董、灵丝技能、技能与纹章的完成情况；解析后可在「列表 / 地图」之间切换，地图上会标出未收集点位，点击图钉可查看说明；第三幕限定内容带「第三幕」标签，并可在地图侧栏一键隐藏。灵丝技能 6 个；技能/能力 7 个；纹章 6 个可获取纹章（猎手纹章初始拥有，不计入收集）。
3. **5小时速通**：查看和编辑速通路线、步骤与折线，支持在游戏地图上校准点位。
4. **底部文件栏**：可以把存档拖入窗口或点击选择文件；浏览器支持 File System Access API 时会记住上次文件的句柄，下次可一键申请读写权限后直接打开。所有引用与版权声明集中在右下角的「声明与引用」弹窗中。

## 引用与致谢

### 空洞骑士存档编辑器

基于 [bloodorca/hollow](https://github.com/bloodorca/hollow) 重写 UI，原项目地址：

- https://github.com/bloodorca/hollow

### 丝之歌收集品解析

「丝之歌收集品」的收集品数据、判定方式与解析逻辑移植自 **rainincat/rainincat.github.io**：

- 原项目地址：https://github.com/rainincat/rainincat.github.io
- 在线站点：https://rainincat.github.io/
- 作者：rainincat

涉及的文件：

- `src/data/silksongCollectibles.js`：收集品清单（场景、坐标、存档字段等）
- `src/data/silksongSkills.js`：灵丝技能的名称、位置与效果说明
- `src/data/silksongAbilities.js`：技能/能力（先祖技艺与蓄力斩）的名称、位置与效果说明
- `src/data/silksongCrests.js`：纹章的名称、位置与效果说明
- `src/utils/silksong.js`：存档解析与收集品判定逻辑
- `src/components/SilksongComponent.vue`：列表展示与「列表 / 地图」切换
- `src/data/silksongCategories.js`：收集品分类元数据
- `src/components/SilksongMap.vue`：真实地图底图、平移缩放、图钉与点位气泡
- `src/data/silksongMap.js`：地图尺寸与收集品点位坐标
- `src/assets/silksong-map.webp`：由游戏地图瓦片合成的真实地图底图

原项目未声明开源许可证，本项目按要求保留原作者署名与原项目地址。如原作者对引用方式有异议，请联系移除相关内容。

### 丝之歌地图数据

「地图」视图的地图底图与收集品点位坐标来自 **betorzdev/pharloom-calculator**：

- 原项目地址：https://github.com/betorzdev/pharloom-calculator
- 许可证：MIT（Copyright (c) 2026 Albert / betorzdev）
- 使用内容：游戏地图瓦片（合成底图）与收集品点位坐标
- 地图底图为 `assets/map/pieces.webp` 按原项目 `PIECES` / `CELLS` 坐标合成后裁剪；《空洞骑士：丝之歌》及其地图、场景与名称版权归 Team Cherry 所有。

## 开发

```bash
pnpm install
pnpm dev
```

构建（输出到 `docs/`，用于 GitHub Pages）：

```bash
pnpm build
```
