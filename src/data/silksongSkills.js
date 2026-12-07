/**
 * 丝之歌灵丝技能（Silk Skills）
 *
 * 存档判定：playerData.Tools.savedData 中对应 Name 的 Data.IsUnlocked。
 * 判定方式与 internalName 参考：
 * https://github.com/Br3zzly/silksong-completionist （MIT）
 * 位置与效果参考：空洞骑士 & 丝之歌中文维基、Mapgenie。
 * 游戏名称与相关素材版权归 Team Cherry 所有。
 */
export const SILKSONG_SKILLS = [
  {
    cId: 201,
    internalName: 'Silk Spear',
    name: '丝之矛',
    scene: '苔栖乡 · 葬仪尖塔（主线必得）',
    description: '消耗灵丝，向前投掷织针突刺。',
    axis: '苔栖乡',
    mapgenieId: 477871,
  },
  {
    cId: 202,
    internalName: 'Thread Sphere',
    name: '灵丝风暴',
    scene: '灰沼 · 鸦虫湖上方的葬仪尖塔',
    description: '挥舞灵丝形成环绕自身的灵丝风暴。',
    axis: '灰沼',
    mapgenieId: 478061,
  },
  {
    cId: 203,
    internalName: 'Parry',
    name: '十字绣',
    scene: '腐汁泽 · 废旧管风琴（击败幻影）',
    description: '用灵丝缠绕织针格挡敌人的攻击，并立即进行反击。',
    axis: '腐汁泽',
    mapgenieId: 478371,
  },
  {
    cId: 204,
    internalName: 'Silk Charge',
    name: '丝刃冲刺',
    scene: '沙噬虫道 · 卡恩织巢内的葬仪尖塔',
    description: '以灵丝与刃锋交织，高速穿透多个敌人。',
    axis: '沙噬虫道',
    mapgenieId: 479079,
  },
  {
    cId: 205,
    mapUnavailable: true,
    internalName: 'Silk Bomb',
    name: '符文之怒',
    scene: '罪石牢狱 · 原初罪者 Boss 房（需叛教钥匙）',
    description: '在敌人身上编织燃烧的灵丝符文。',
    axis: '罪石牢狱',
    mapgenieId: 479025,
  },
  {
    cId: 206,
    act: 3,
    internalName: 'Silk Boss Needle',
    name: '苍白之爪',
    scene: '第三幕 · 摇篮（苍白之母战场）',
    description: '利用灵丝编织出追踪敌人的致命利爪。',
    axis: '摇篮',
    mapgenieId: 479606,
  },
]
