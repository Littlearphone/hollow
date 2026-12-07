/**
 * 丝之歌 100% 完成度中的丝之心与升级项。
 * 字段参考 Br3zzly/silksong-completionist（MIT）。
 */
export const SILKSONG_SILK_HEARTS = [
  { cId: 601, name: '丝之心 1', scene: '髓骨洞窟 · 击败钟道兽', description: '击败钟道兽后获得。', flag: 'Memory_Silk_Heart_BellBeast' },
  { cId: 602, name: '丝之心 2', scene: '摇篮圣所 · 击败蕾丝', description: '击败蕾丝后获得。', flag: 'Memory_Silk_Heart_LaceTower' },
  { cId: 603, name: '丝之心 3', scene: '散茧魂渊 · 击败 BOSS', description: '在白愈厅取得医师钥匙后进入散茧魂渊，击败 BOSS 获得。', flag: 'Memory_Silk_Heart_WardBoss' },
]

export const SILKSONG_NEEDLE_UPGRADES = [
  { cId: 611, name: '银针升级 1', scene: '钟心镇 · 击败黑寡妇后找针匠', description: '第一次银针升级。', min: 1 },
  { cId: 612, name: '银针升级 2', scene: '低语书库 · 苍白油 1（推箱子房间）', description: '在低语书库推箱子解谜后，进入东侧房间取得第一个苍白油。', min: 2 },
  { cId: 613, name: '银针升级 3', scene: '圣歌盟地 · 苍白油 2（纺络珍馐）', description: '完成「纺络珍馐」任务后取得第二个苍白油。', min: 3 },
  { cId: 614, name: '银针升级 4', scene: '跳蚤最终地 · 苍白油 3（第三幕跳蚤小游戏）', description: '收集全部跳蚤后，在第三幕三个跳蚤小游戏中均拿到第一名。', min: 4, act: 3 },
]

export const SILKSONG_TOOL_POUCH_UPGRADES = [
  { cId: 621, name: '扩容工具袋 1', scene: '远野 · 商人莫特', description: '在远野商人莫特处购买。', flag: 'PurchasedPilgrimsRestToolPouch' },
  { cId: 622, name: '扩容工具袋 2', scene: '骸骨洞穴 · 洛迪小游戏', description: '玩洛迪的小游戏后获得；第三幕可直接获取。', minFlag: 'pinGalleriesCompleted', min: 1, sceneBool: ['Bone_12', 'Ladybug Craft Pickup'] },
  { cId: 623, name: '扩容工具袋 3', scene: '灰沼酒馆 · 纺络虫族图鉴', description: '完成「纺络虫族图鉴」后获得。', quest: 'Journal' },
  { cId: 624, name: '扩容工具袋 4', scene: '腐汁泽 · 解救 20 只跳蚤', description: '解救 20 只跳蚤后获得。', sceneBool: ['Aqueduct_05', 'Caravan Troupe Leader Fleatopia NPC'] },
]

export const SILKSONG_CRAFT_KIT_UPGRADES = [
  { cId: 631, name: '扩容制作匣 1', scene: '深坞 · 熔炉之女', description: '在深坞商人熔炉之女处购买。', flag: 'PurchasedForgeToolKit' },
  { cId: 632, name: '扩容制作匣 2', scene: '钟心镇 · 清剿腐囊虫', description: '完成「清剿腐囊虫」任务后获得。', quest: 'Crow Feathers' },
  { cId: 633, name: '扩容制作匣 3', scene: '罪石牢狱 · 格里尔', description: '在罪石牢狱商人处购买。', flag: 'purchasedGrindleToolKit' },
  { cId: 634, name: '扩容制作匣 4', scene: '圣堡工厂 · 建筑师', description: '在圣堡工厂建筑师处购买。', flag: 'PurchasedArchitectToolKit' },
]
