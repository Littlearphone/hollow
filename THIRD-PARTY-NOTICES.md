# 第三方引用声明

本项目包含从第三方项目移植的功能。以下内容按原项目署名保留出处。

## 丝之歌收集品解析

- 原项目：rainincat/rainincat.github.io（丝之歌存档收集品解析）
- 原项目地址：https://github.com/rainincat/rainincat.github.io
- 在线站点：https://rainincat.github.io/
- 作者：rainincat
- 许可证：原项目仓库未声明开源许可证

### 移植范围

| 本项目文件 | 来源 |
| --- | --- |
| `src/data/silksongCollectibles.js` | 原项目构建产物 `index.js` 中的收集品数据表（`cId`、`type`、`scene`、`ev`、`ev1`、`ev2`、`axis`） |
| `src/utils/silksong.js` | 原项目的存档解密、收集品判定与状态计算逻辑 |
| `src/components/SilksongComponent.vue` | 原项目页面的信息结构（分类、数量、状态、使用说明），UI 按本项目的 naive-ui 风格重写 |

本项目对上述内容做了以下调整：

- 使用本项目已有的 `Decode`（aes-js + 自定义 base64）替代原项目的 crypto-js 实现，二者使用相同的 C# 头、AES-ECB 密钥与 PKCS#7 填充；
- 增加未加密 `.dat`（如 Switch 存档）直接按 JSON 读取的兼容处理；
- 增加错误提示、状态图例与引用声明。

原项目未声明开源许可证。本项目按需求在页面、README 与本文件中保留原作者署名和原项目地址；如原作者对引用方式有异议，请联系移除相关内容。

## 技能、能力与纹章数据

- 存档字段与 internalName 参考：
  [Br3zzly/silksong-completionist](https://github.com/Br3zzly/silksong-completionist)
  （MIT License，Copyright (c) 2025 Br3zzly, Sai Kishore Komanduri）
- 技能分类、位置与效果参考：
  [游民星空《丝之歌》100% 探索全收集攻略](https://www.gamersky.com/handbook/202509/2022285.shtml)
- 位置与效果参考：
  [Mapgenie Silksong Map](https://mapgenie.io/hollow-knight-silksong/maps/pharloom)
  与 [空洞骑士 & 丝之歌中文维基](https://hkss.huijiwiki.com/)
- 本项目只使用其中的字段名、分类、位置资料与中文效果说明，按本项目的数据结构重新整理；
  坐标已从原始地图像素换算到裁剪后的地图底图像素坐标系。

## 丝之歌地图与点位数据

- 原项目：betorzdev/pharloom-calculator
- 原项目地址：https://github.com/betorzdev/pharloom-calculator
- 作者：Albert（betorzdev）
- 许可证：MIT License，Copyright (c) 2026 Albert（betorzdev）

### 使用范围

| 本项目文件 | 来源 |
| --- | --- |
| `src/data/silksongMap.js` | 原项目 `js/spots.js` 中与本项目收集品对应的点位坐标（`XY`），按底图裁剪偏移换算 |
| `src/assets/silksong-map.webp` | 原项目 `assets/map/pieces.webp` 的游戏地图瓦片，按 `PIECES` / `CELLS` 坐标合成并裁剪空白边缘 |
| `src/components/SilksongMap.vue` | 本项目自行实现的地图平移缩放、图钉、类别筛选与点位气泡 |

收集品与点位的对应关系由本项目根据存档判定条件（`ev` / `ev1` / `ev2`）匹配生成；少量商店、任务与特殊跳蚤点位缺少精确坐标时，标注在其所在房间的中心。

《Hollow Knight: Silksong》及其地图、场景、名称与相关素材版权归 Team Cherry 所有。本项目使用上述游戏地图瓦片合成底图，仅用于非商业粉丝工具；MIT 许可证只覆盖原项目与本项目的代码。

### MIT License

```text
MIT License

Copyright (c) 2026 Albert (betorzdev)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
