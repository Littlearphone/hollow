/**
 * 丝之歌技能 / 能力（Ancestral Arts 与其它能力）
 *
 * 存档判定：playerData 中对应的布尔字段。
 * 字段名与位置参考：
 * https://github.com/Br3zzly/silksong-completionist （MIT）
 * 游戏内名称、位置与效果参考：Gamersky 全收集攻略、空洞骑士 & 丝之歌中文维基。
 * 游戏名称与相关素材版权归 Team Cherry 所有。
 */
export const SILKSONG_ABILITIES = [
  {
    cId: 401,
    flag: 'hasDash',
    name: '疾风步',
    scene: '深坞上层',
    description: '向前冲刺，长按可奔跑，并能接超远距离跳跃。',
    axis: '深坞',
    mapgenieId: 477915,
  },
  {
    cId: 402,
    flag: 'hasWalljump',
    name: '蛛攀术',
    scene: '甲木林 · 击败碎裂者修女后的跳跳乐',
    description: '攀附垂直墙壁并向上弹跳，快速攀升至高处。',
    axis: '甲木林',
    mapgenieId: 478189,
  },
  {
    cId: 403,
    flag: 'hasNeedolin',
    name: '织忆弦针',
    scene: '钟心镇 · 击败黑寡妇后',
    description: '用灵丝给织针上弦，拨弹古调，可与机关和记忆互动。',
    axis: '钟心镇',
    mapgenieId: 478199,
  },
  {
    cId: 404,
    mapUnavailable: true,
    flag: 'hasChargeSlash',
    name: '蓄力斩',
    scene: '蚀阶 · 针姬住处',
    description: '将力量凝聚于织针，长按攻击蓄力，释放致命一击。',
    axis: '蚀阶',
    mapgenieId: 478510,
  },
  {
    cId: 405,
    flag: 'hasHarpoonDash',
    name: '飞针冲刺',
    scene: '圣堡工厂右侧',
    description: '掷针为锚，牵引冲刺，并可抓住钩环。',
    axis: '圣堡工厂',
    mapgenieId: 478714,
  },
  {
    cId: 406,
    act: 3,
    flag: 'hasSuperJump',
    name: '灵丝升腾',
    scene: '第三幕 · 深渊',
    description: '向空中掷出织针并跃升至高处，消耗灵丝。',
    axis: '深渊',
    mapgenieId: 479288,
  },
  {
    cId: 407,
    flag: 'HasBoundCrestUpgrader',
    name: '风灵谣',
    scene: '阿特拉织巢 · 与伊娃对话（解锁足够纹章槽后）',
    description: '伊娃的灵魂与你同在，在长椅休息时持续恢复灵丝。',
    axis: '阿特拉织巢',
    mapgenieId: 479654,
  },
]
