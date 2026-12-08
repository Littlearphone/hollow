import { SPEEDRUN_VIA } from './speedrunPath.js'

/**
 * 5 小时速通路线（示意版）。
 * 坐标为当前裁剪地图 2562 x 1832 下的位置；后续可按实际路线继续校准。
 */
export const SPEEDRUN_STEPS = {
  start: {
    id: 'start',
    title: '苔穴起点',
    area: '苔穴',
    type: 'start',
    point: [531.5, 1451],
    tips: ['开局正常走苔穴，优先拿丝之矛。', '不必清空小怪，保持移动。'],
  },
  bellBeast: {
    id: 'bellBeast',
    title: '钟道兽',
    area: '苔穴',
    type: 'boss',
    point: [443, 1375],
    tips: ['开局没有爬墙，必须先打钟道兽，不能从起点直接往上走。', '打完钟道兽才能进入骸底镇并继续往深坞。'],
  },
  boneBottom: {
    id: 'boneBottom',
    title: '骸底镇',
    area: '骸底镇',
    type: 'area',
    point: [607.9, 1355.4],
    tips: ['打完钟道兽后进入骸底镇，补给并准备去深坞。', '这里开始才有继续向下的路线。'],
  },
  dash: {
    id: 'dash',
    title: '疾风步',
    area: '深坞',
    type: 'ability',
    point: [1388.3, 1307.2],
    tips: ['拿到疾风步后跑图效率质变。', '没有疾风步前，斜下劈赶路通常比走路快。'],
  },
  fourthChorus: {
    id: 'fourthChorus',
    title: '第四圣咏团',
    area: '远野',
    type: 'boss',
    point: [1851.4, 1409.6],
    tips: ['两边出风场时上去打石头。', '不追求极限可以不打 skip，稳定通过更重要。'],
  },
  bellhart: {
    id: 'bellhart',
    title: '钟心镇',
    area: '钟心镇',
    type: 'area',
    point: [1096.1, 1124.7],
    tips: ['到达钟心镇，先不急着打黑寡妇。', '黑寡妇房间从甲木林右上角进入；还没拿爬墙就先上甲木林。'],
  },
  cling: {
    id: 'cling',
    title: '爬墙',
    area: '甲木林',
    type: 'ability',
    point: [808.6, 978.5],
    tips: ['可以正常打修女，也可以引花怪下劈 skip。', 'skip 不熟就正常打，别在这里耗太多。'],
  },
  widow: {
    id: 'widow',
    title: '黑寡妇 / 织忆弦针',
    area: '钟心镇',
    type: 'boss',
    point: [1099.2, 1067.7],
    tips: ['黑寡妇掉落织忆弦针，进圣堡大门必需。', '打完回钟心镇坐椅子/车站，再决定走迷瘴或蚀阶。'],
  },
  mist: {
    id: 'mist',
    title: '迷瘴入口',
    area: '罪途',
    type: 'guide',
    point: [1564.4, 864.8],
    tips: [
      '迷瘴是随机房间迷宫，没有固定地图。',
      '每个房间找白色蝴蝶，靠近后弹织忆弦针。',
      '蝴蝶会飞向正确出口，跟着它走。',
      '走错出口或掉进迷雾会回到入口。',
      '前半段连续走对约 4 个出口后进入中段长廊。',
      '击败废鸣管风琴的幽影后，迷瘴会消散。',
    ],
  },
  phantom: {
    id: 'phantom',
    title: '幽影',
    area: '废鸣管风琴',
    type: 'boss',
    point: [1651.5, 797.6],
    tips: ['迷瘴尽头 Boss，击败后迷雾消散。', '丝魂抓取会吸走灵丝，尽量不要被围。'],
  },

  farFieldsStation: {
    id: 'farFieldsStation',
    title: '远野车站',
    area: '远野',
    type: 'station',
    point: [1846, 1335],
    tips: ['打完第四圣咏团后从远野车站坐钟道回钟心镇。', '车站和钟道互通，别直接往左跑。'],
  },
  bellhartStation: {
    id: 'bellhartStation',
    title: '钟心镇车站',
    area: '钟心镇',
    type: 'station',
    point: [1095, 1101],
    tips: ['下车后先处理钟心镇的黑寡妇和织忆弦针。', '车站也是后面回钟心镇升级的落点。'],
  },
  bellhartStationReturn: {
    id: 'bellhartStationReturn',
    title: '钟心镇车站',
    area: '钟心镇',
    type: 'station',
    point: [1095, 1118],
    tips: ['拿完苍白油后回钟心镇升级，再从这里坐钟道回圣堡。'],
  },
  cityStation: {
    id: 'cityStation',
    title: '圣堡车站',
    area: '圣堡',
    type: 'station',
    point: [1478, 614],
    tips: ['从钟心镇坐钟道回圣堡，出站后往高庭方向走。'],
  },

  shellwoodStation: {
    id: 'shellwoodStation',
    title: '甲木林车站',
    area: '甲木林',
    type: 'station',
    point: [701, 1030],
    tips: ['拿完爬墙后从甲木林车站往左去蚀阶。', '这条是正门路线的关键换乘点。'],
  },
  blastedStepsStation: {
    id: 'blastedStepsStation',
    title: '蚀阶车站',
    area: '蚀阶',
    type: 'station',
    point: [452, 836],
    tips: ['从甲木林车站到蚀阶车站，出站后往右上打末代裁决者。', '正门路线从这里开始进入蚀阶跳跳乐。'],
  },
  sinner: {
    id: 'sinner',
    title: '罪途',
    area: '罪途',
    type: 'area',
    point: [1958.4, 945.2],
    tips: ['从钟心镇经灰沼进入罪途，再往迷瘴入口走。', '这里是迷瘴路线的必经区域；正门路线不走这里。'],
  },
  lastJudge: {
    id: 'lastJudge',
    title: '末代裁决者',
    area: '圣堡大门',
    type: 'boss',
    point: [697.7, 780.1],
    tips: ['正门路线 Boss。', '打完进入圣堡，路线回到主线。'],
  },
  cogwork: {
    id: 'cogwork',
    title: '机枢舞者',
    area: '圣堡',
    type: 'boss',
    point: [1297.7, 430.6],
    tips: ['第二幕开场 Boss。', '打完往书库方向走。'],
  },
  trobbio: {
    id: 'trobbio',
    title: '特罗比奥',
    area: '圣堡',
    type: 'boss',
    point: [1488.4, 586.9],
    tips: ['书库路线上的 Boss。', '打之前可以坐圣堡钟道椅子，减少重跑。'],
  },
  clawline: {
    id: 'clawline',
    title: '飞针',
    area: '圣堡工厂',
    type: 'ability',
    point: [1321.9, 794.9],
    tips: ['坐电梯下工厂拿飞针。', '电梯快到底时打开关让电梯回去，后面还要用。'],
  },
  upgrade: {
    id: 'upgrade',
    title: '回钟心镇升级',
    area: '钟心镇',
    type: 'backtrack',
    point: [1120, 1146],
    tips: ['书库拿苍白油后坐钟道回钟心镇强化。', '这是整条路线最明显的一段回头路。'],
  },
  highHalls: {
    id: 'highHalls',
    title: '高庭连战',
    area: '圣堡',
    type: 'boss',
    point: [1227.3, 409.4],
    tips: ['全线最大的翻车点，预留重试时间。', '飞行怪多，可以用丝之矛/工具先清场。'],
  },
  cradle: {
    id: 'cradle',
    title: '摇篮',
    area: '摇篮',
    type: 'area',
    point: [1393.6, 186.2],
    tips: ['高庭之后上摇篮，准备二见蕾丝。'],
  },
  end: {
    id: 'end',
    title: '二见蕾丝 / 丝母',
    area: '摇篮',
    type: 'end',
    point: [1310, 105],
    tips: ['任意结局都算 5 小时成就；二幕假结局最短。'],
  },
}

const MIST_ROUTE = [
  'start',
  'bellBeast',
  'boneBottom',
  'dash',
  'fourthChorus',
  'farFieldsStation',
  'bellhartStation',
  'bellhart',
  'cling',
  'widow',
  'sinner',
  'mist',
  'phantom',
  'cogwork',
  'trobbio',
  'clawline',
  'upgrade',
  'bellhartStationReturn',
  'cityStation',
  'highHalls',
  'cradle',
  'end',
]

const GATE_ROUTE = [
  'start',
  'boneBottom',
  'dash',
  'fourthChorus',
  'farFieldsStation',
  'bellhartStation',
  'bellhart',
  'cling',
  'widow',
  'shellwoodStation',
  'blastedStepsStation',
  'lastJudge',
  'cogwork',
  'trobbio',
  'clawline',
  'upgrade',
  'bellhartStationReturn',
  'cityStation',
  'highHalls',
  'cradle',
  'end',
]


const MAZE_SEGMENTS = new Set(['mist>phantom'])
const SEGMENT_OFFSETS = {
  'cling>widow': 5,
  'clawline>upgrade': -5,
}

const STATION_JUMPS = new Set([
  'farFieldsStation>bellhartStation',
  'bellhartStationReturn>cityStation',
  'shellwoodStation>blastedStepsStation',
])

const BACKTRACK_SEGMENTS = new Set(['clawline>upgrade', 'upgrade>bellhartStationReturn'])


function createRoute(id, name, color, steps) {
  return {
    id,
    name,
    color,
    target: '5 小时内 · 二幕假结局',
    steps,
    segments: steps.slice(1).map((to, index) => {
      const from = steps[index]
      const key = `${from}>${to}`
      return {
        from,
        to,
        via: SPEEDRUN_VIA[key] || [],
        backtrack: BACKTRACK_SEGMENTS.has(key),
        stationJump: STATION_JUMPS.has(key),
        special: MAZE_SEGMENTS.has(key),
        offset: SEGMENT_OFFSETS[key] || 0,
      }
    }),
  }
}

export const SPEEDRUN_ROUTES = [
  createRoute('mist', '迷瘴快线', '#2563eb', MIST_ROUTE),
  createRoute('gate', '正门稳妥', '#e8590c', GATE_ROUTE),
]
