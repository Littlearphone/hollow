/**
 * 丝之歌纹章（Crests）
 *
 * 存档判定：playerData.ToolEquips.savedData 中对应 Name 的 Data.IsUnlocked。
 * internalName 参考：
 * https://github.com/Br3zzly/silksong-completionist （MIT）
 * 效果与位置参考：空洞骑士 & 丝之歌中文维基、Mapgenie。
 * 游戏名称与相关素材版权归 Team Cherry 所有。
 */
export const SILKSONG_CRESTS = [
  {
    cId: 301,
    internalName: 'Hunter',
    name: '猎手纹章',
    scene: '初始拥有',
    description: '潜行猎杀，致命打击。连续攻击可积累专注力，提升织针伤害。',
    axis: '初始拥有',
    mapgenieId: null,
    defaultOwned: true,
  },
  {
    cId: 302,
    internalName: 'Warrior',
    name: '野兽纹章',
    scene: '猎人小径 · 野兽教堂',
    description: '野蛮撕裂敌人。缚丝后进入狂暴，提升攻击并汲取生命。',
    axis: '猎人小径',
    mapgenieId: 478020,
  },
  {
    cId: 303,
    internalName: 'Reaper',
    name: '收割者纹章',
    scene: '灰沼 · 收割者教堂',
    description: '以沉重弧形斩击攻击，从敌人身上收割额外灵丝。',
    axis: '灰沼',
    mapgenieId: 478156,
  },
  {
    cId: 304,
    internalName: 'Wanderer',
    name: '漫游者纹章',
    scene: '骸冢（Bonegrave）· 漫游者教堂',
    description: '精准灵巧的攻击，距离较短；蓄力斩多段，命中时机可触发会心一击。',
    axis: '骸冢',
    mapgenieId: 478240,
  },
  {
    cId: 305,
    internalName: 'Toolmaster',
    name: '建筑师纹章',
    scene: '圣堡工厂 · 建筑师教堂（需建筑师钥匙）',
    description: '旋转织针撕裂敌人，消耗灵丝快速制作新工具。',
    axis: '圣堡工厂',
    mapgenieId: 478745,
  },
  {
    cId: 306,
    internalName: 'Witch',
    name: '女巫纹章',
    scene: '灰沼 · 雅纳碧的诊所（完成「重生仪式」与「寄生手术」后获得）',
    description: '挥舞甩动织针，通过扭曲根须窃取敌人生命。',
    axis: '灰沼',
    mapgenieId: 478815,
  },
  {
    cId: 307,
    internalName: 'Spell',
    name: '萨满纹章',
    scene: '苔藓洞穴 · 颓败教堂（第一块石碑上方，需灵丝升腾）',
    description: '发射针气，用强力符文强化灵丝技能。',
    axis: '苔藓洞穴',
    mapgenieId: 479384,
  },
]
