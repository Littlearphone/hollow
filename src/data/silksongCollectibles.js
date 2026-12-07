/**
 * 丝之歌（Hollow Knight: Silksong）收集品清单
 *
 * 数据来源：https://github.com/rainincat/rainincat.github.io
 * 原作者：rainincat
 * 在线站点：https://rainincat.github.io/
 *
 * 本文件中的收集品条目（场景、坐标、事件类型、存档字段等）来自上述项目，
 * 按其原始数据移植，仅用于本项目中的“丝之歌收集品解析”功能。
 * 原项目未声明开源许可证，此处保留完整署名与原项目地址。
 */

/**
 * 收集品类型：
 * 0 面具碎片 | 1 丝轴碎片 | 3 忆境纪念盒 | 4 制造金属
 * 5 苔莓 | 6 跳蚤旅团 | 7 古董（圣咏音筒）
 */
export const COLLECTIBLE_TYPES = {
  HEART: 0,
  SILK: 1,
  BOX: 3,
  METAL: 4,
  BERRY: 5,
  FLEA: 6,
  RELIC: 7,
}

/**
 * @typedef {Object} SilksongCollectible
 * @property {number} cId 条目编号
 * @property {number} type 收集品类型，见 COLLECTIBLE_TYPES
 * @property {string} scene 场景描述
 * @property {number} ev 判定方式：0=场景持久化标记，1=购买/解救标记，2=任务完成，3=遗物收集
 * @property {string} ev1 场景名（ev=0 时）或存档用途说明
 * @property {string} ev2 持久化标记 ID / 存档字段编号 / 任务名 / 遗物名
 * @property {string} axis 地图坐标
 */

/** @type {SilksongCollectible[]} */
export const SILKSONG_COLLECTIBLES = [
  {
    cId: 1,
    type: 4,
    scene: '髓骨洞窟',
    ev: 0,
    ev1: 'Bone_07',
    ev2: 'Collectable Item Pickup - Tool Metal',
    axis: 'Bone_07(37,5)'
  },
  {
    cId: 2,
    type: 4,
    scene: '深坞右侧宝箱',
    ev: 0,
    ev1: 'Dock_03',
    ev2: 'Collectable Item Pickup',
    axis: 'Dock_03(11,82)'
  },
  {
    cId: 3,
    type: 3,
    scene: '猎人小径野兽教堂旁',
    ev: 0,
    ev1: 'Ant_20',
    ev2: 'Collectable Item Pickup',
    axis: 'Ant_20(145,12)'
  },
  {
    cId: 4,
    type: 0,
    scene: '远野炸地板',
    ev: 0,
    ev1: 'Bone_East_20',
    ev2: 'Heart Piece',
    axis: 'Bone_East_20(92,17)'
  },
  {
    cId: 5,
    type: 0,
    scene: '骸底镇买面具',
    ev: 1,
    ev1: 'Bonetown',
    ev2: '1',
    axis: '商店购买'
  },
  {
    cId: 6,
    type: 4,
    scene: '骸底镇买金属',
    ev: 1,
    ev1: 'Bonetown',
    ev2: '2',
    axis: '商店购买'
  },
  {
    cId: 7,
    type: 0,
    scene: '沙虫道_简易钥匙门前（底部隐藏墙）',
    ev: 0,
    ev1: 'Crawl_02',
    ev2: 'Heart Piece',
    axis: 'Crawl_02(22,5)'
  },
  {
    cId: 8,
    type: 3,
    scene: '朝圣者憩所购买',
    ev: 1,
    ev1: 'Bone_East_10_Room',
    ev2: '3',
    axis: 'Bone_East_10_Room(62,14)'
  },
  {
    cId: 9,
    type: 0,
    scene: '壳木林（下劈花朵连跳）',
    ev: 0,
    ev1: 'Shellwood_14',
    ev2: 'Heart Piece',
    axis: 'Shellwood_14(128,12)'
  },
  {
    cId: 10,
    type: 3,
    scene: '髓骨洞窟(需爬墙)',
    ev: 0,
    ev1: 'Bone_18',
    ev2: 'Collectable Item Pickup',
    axis: 'Bone_18(36,22)'
  },
  {
    cId: 11,
    type: 0,
    scene: '洞窟与深坞之间',
    ev: 0,
    ev1: 'Dock_08',
    ev2: 'Heart Piece',
    axis: 'Dock_08(54,20)'
  },
  {
    cId: 12,
    type: 3,
    scene: '骸底镇暴烈燧甲虫任务',
    ev: 2,
    ev1: 'Bonetown',
    ev2: 'Rock Rollers',
    axis: '任务提交'
  },
  {
    cId: 13,
    type: 1,
    scene: '阿特拉织巢',
    ev: 0,
    ev1: 'Weave_11',
    ev2: 'Silk Spool',
    axis: 'Weave_11(15,24)'
  },
  {
    cId: 14,
    type: 3,
    scene: '钟心镇买纪念盒',
    ev: 1,
    ev1: 'Belltown',
    ev2: '4',
    axis: '商店购买'
  },
  {
    cId: 15,
    type: 3,
    scene: '圣堡工厂忏悔机旁光源（打完白愈厅boss向下）',
    ev: 0,
    ev1: 'Under_08',
    ev2: 'Collectable Item Pickup',
    axis: 'Under_08(61,18)'
  },
  {
    cId: 16,
    type: 1,
    scene: '圣堡工厂中部',
    ev: 0,
    ev1: 'Under_10',
    ev2: 'Silk Spool',
    axis: 'Under_10(22,6)'
  },
  {
    cId: 17,
    type: 1,
    scene: '圣扉巨门顶部',
    ev: 0,
    ev1: 'Song_19_entrance',
    ev2: 'Silk Spool',
    axis: 'Song_19_entrance(22,94)'
  },
  {
    cId: 18,
    type: 3,
    scene: '圣堡钟道顶部',
    ev: 0,
    ev1: 'Bellway_City',
    ev2: 'Collectable Item Pickup',
    axis: 'Bellway_City(68,26)'
  },
  {
    cId: 19,
    type: 1,
    scene: '圣堡工厂右侧矿洞底',
    ev: 0,
    ev1: 'Library_11b',
    ev2: 'Silk Spool',
    axis: 'Library_11b(22,7)'
  },
  {
    cId: 20,
    type: 4,
    scene: '圣堡工厂右下',
    ev: 0,
    ev1: 'Under_19b',
    ev2: 'Collectable Item Pickup - Tool Metal',
    axis: 'Under_19b(10,7)'
  },
  {
    cId: 21,
    type: 1,
    scene: '灰沼顶部（右有奴仆暗道）',
    ev: 0,
    ev1: 'Greymoor_02',
    ev2: 'Silk Spool',
    axis: 'Greymoor_02(30,137)'
  },
  {
    cId: 22,
    type: 1,
    scene: '白愈厅救谢尔玛',
    ev: 2,
    ev1: 'Ward_09',
    ev2: 'Save Sherma',
    axis: 'Ward_09(53,5)'
  },
  {
    cId: 23,
    type: 1,
    scene: '白愈厅电梯下方',
    ev: 0,
    ev1: 'Ward_01',
    ev2: 'Silk Spool',
    axis: 'Ward_01(29,6)'
  },
  {
    cId: 24,
    type: 1,
    scene: '钟心镇买丝轴',
    ev: 1,
    ev1: 'Belltown',
    ev2: '5',
    axis: '商店购买'
  },
  {
    cId: 25,
    type: 0,
    scene: '圣歌盟地买面具',
    ev: 1,
    ev1: 'Song_Enclave',
    ev2: '6',
    axis: '商店购买'
  },
  {
    cId: 26,
    type: 0,
    scene: '火灵竹林_最右侧',
    ev: 0,
    ev1: 'Wisp_07',
    ev2: 'Heart Piece',
    axis: 'Wisp_07(251,24)'
  },
  {
    cId: 27,
    type: 4,
    scene: '火灵竹林_上方小道旁',
    ev: 0,
    ev1: 'Wisp_05',
    ev2: 'Collectable Item Pickup - Tool Metal',
    axis: 'Wisp_05(42,58)'
  },
  {
    cId: 28,
    type: 1,
    scene: '忆廊_左侧翠庭生态区',
    ev: 0,
    ev1: 'Arborium_09',
    ev2: 'Silk Spool',
    axis: 'Arborium_09(19,32)'
  },
  {
    cId: 29,
    type: 3,
    scene: '忆廊_中部壳木林生态区',
    ev: 0,
    ev1: 'Arborium_05',
    ev2: 'Collectable Item Pickup',
    axis: 'Arborium_05(5,9)'
  },
  {
    cId: 30,
    type: 4,
    scene: '腐殖渠_蚤托邦右侧',
    ev: 0,
    ev1: 'Aqueduct_05',
    ev2: 'Collectable Item Pickup - Tool Metal',
    axis: 'Aqueduct_05(325,17)'
  },
  {
    cId: 31,
    type: 0,
    scene: '远野岩浆挑战',
    ev: 0,
    ev1: 'Bone_East_LavaChallenge',
    ev2: 'Heart Piece (1)',
    axis: 'Bone_East_LavaChallenge(21,278)'
  },
  {
    cId: 32,
    type: 3,
    scene: '腐汁泽车站左侧',
    ev: 0,
    ev1: 'Shadow_20',
    ev2: 'Collectable Item Pickup',
    axis: 'Shadow_20(18,25)'
  },
  {
    cId: 33,
    type: 3,
    scene: '腐汁泽打沙包',
    ev: 0,
    ev1: 'Shadow_27',
    ev2: 'Sack Corpse Pickup',
    axis: 'Shadow_27(192,10)'
  },
  {
    cId: 34,
    type: 0,
    scene: '腐汁泽（粪海狂蛆跑酷）',
    ev: 0,
    ev1: 'Shadow_13',
    ev2: 'Heart Piece',
    axis: 'Shadow_13(308,63)'
  },
  {
    cId: 35,
    type: 3,
    scene: '中途酒馆（需二段跳）',
    ev: 0,
    ev1: 'Halfway_01',
    ev2: 'Collectable Item Pickup',
    axis: 'Halfway_01(9,15)'
  },
  {
    cId: 36,
    type: 1,
    scene: '蚀阶小偷购买',
    ev: 1,
    ev1: 'Coral_42',
    ev2: '7',
    axis: 'Coral_42(27,22)'
  },
  {
    cId: 37,
    type: 3,
    scene: '卡拉卡沙川（灰色忆痕下方）',
    ev: 0,
    ev1: 'Coral_23',
    ev2: 'Collectable Item Pickup',
    axis: 'Coral_23(91,52)'
  },
  {
    cId: 38,
    type: 4,
    scene: '蚀阶（boss门前两铃铛下去）',
    ev: 0,
    ev1: 'Coral_32',
    ev2: 'Collectable Item Pickup - Tool Metal',
    axis: 'Coral_32(78,9)'
  },
  {
    cId: 39,
    type: 1,
    scene: '跳蚤旅团搬到蚀阶',
    ev: 1,
    ev1: 'Coral_Judge_Arena',
    ev2: '8',
    axis: 'Coral_Judge_Arena(24,25)'
  },
  {
    cId: 40,
    type: 3,
    scene: '灰沼车站左侧',
    ev: 0,
    ev1: 'Greymoor_16',
    ev2: 'Collectable Item Pickup',
    axis: 'Greymoor_16(131,53)'
  },
  {
    cId: 41,
    type: 0,
    scene: '机枢核心左边',
    ev: 0,
    ev1: 'Song_09',
    ev2: 'Heart Piece',
    axis: 'Song_09(42,43)'
  },
  {
    cId: 42,
    type: 0,
    scene: '阿特拉织巢',
    ev: 0,
    ev1: 'Weave_05b',
    ev2: 'Heart Piece',
    axis: 'Weave_05b(161,29)'
  },
  {
    cId: 43,
    type: 0,
    scene: '钟心镇猎杀兽蝇任务',
    ev: 2,
    ev1: 'Belltown',
    ev2: 'Beastfly Hunt',
    axis: '任务提交'
  },
  {
    cId: 44,
    type: 0,
    scene: '书库玻璃罐',
    ev: 0,
    ev1: 'Library_05',
    ev2: 'library_glass_heart_piece',
    axis: 'Library_05(17,70)'
  },
  {
    cId: 45,
    type: 1,
    scene: '高庭顶部',
    ev: 0,
    ev1: 'Hang_03_top',
    ev2: 'Silk Spool',
    axis: 'Hang_03_top(18,156)'
  },
  {
    cId: 46,
    type: 4,
    scene: '圣歌盟地买金属（需再寻商贾）',
    ev: 1,
    ev1: 'Song_Enclave',
    ev2: '9',
    axis: '商店购买'
  },
  {
    cId: 47,
    type: 1,
    scene: '圣歌盟地买丝轴（需再寻商贾）',
    ev: 1,
    ev1: 'Song_Enclave',
    ev2: '10',
    axis: '商店购买'
  },
  {
    cId: 48,
    type: 0,
    scene: '监狱右上',
    ev: 0,
    ev1: 'Slab_17',
    ev2: 'Heart Piece',
    axis: 'Slab_17(19,68)'
  },
  {
    cId: 49,
    type: 1,
    scene: '监狱左侧',
    ev: 0,
    ev1: 'Peak_01',
    ev2: 'Silk Spool',
    axis: 'Peak_01(86,192)'
  },
  {
    cId: 50,
    type: 0,
    scene: '雪山左侧柱子内',
    ev: 0,
    ev1: 'Peak_04c',
    ev2: 'Heart Piece',
    axis: 'Peak_04c(68,8)'
  },
  {
    cId: 51,
    type: 0,
    scene: '蚀阶（冲刺跳+飞针+二段跳）',
    ev: 0,
    ev1: 'Coral_19b',
    ev2: 'Heart Piece',
    axis: 'Coral_19b(75,108)'
  },
  {
    cId: 52,
    type: 1,
    scene: '深坞（熔岩地板房）',
    ev: 0,
    ev1: 'Bone_East_13',
    ev2: 'Silk Spool',
    axis: 'Bone_East_13(41,24)'
  },
  {
    cId: 53,
    type: 1,
    scene: '德鲁伊下方',
    ev: 0,
    ev1: 'Bone_11b',
    ev2: 'Silk Spool',
    axis: 'Bone_11b(31,5)'
  },
  {
    cId: 54,
    type: 1,
    scene: '深坞右侧',
    ev: 0,
    ev1: 'Dock_03c',
    ev2: 'Silk Spool',
    axis: 'Dock_03c(128,55)'
  },
  {
    cId: 55,
    type: 1,
    scene: '机枢核心右下',
    ev: 0,
    ev1: 'Cog_07',
    ev2: 'Silk Spool',
    axis: 'Cog_07(83,15)'
  },
  {
    cId: 56,
    type: 3,
    scene: '沙虫道左下',
    ev: 0,
    ev1: 'Crawl_09',
    ev2: 'Collectable Item Pickup',
    axis: 'Crawl_09(130,5)'
  },
  {
    cId: 57,
    type: 3,
    scene: '蚀阶（下层椅子跳跳乐）',
    ev: 0,
    ev1: 'Coral_02',
    ev2: 'Collectable Item Pickup (1)',
    axis: 'Coral_02(202,45)'
  },
  {
    cId: 58,
    type: 3,
    scene: '书库右上',
    ev: 0,
    ev1: 'Library_08',
    ev2: 'Collectable Item Pickup',
    axis: 'Library_08(106,35)'
  },
  {
    cId: 59,
    type: 3,
    scene: '深坞温泉房下方',
    ev: 0,
    ev1: 'Dock_13',
    ev2: 'Collectable Item Pickup',
    axis: 'Dock_13(15,5)'
  },
  {
    cId: 60,
    type: 3,
    scene: '监狱右侧',
    ev: 0,
    ev1: 'Slab_Cell_Quiet',
    ev2: 'Collectable Item Pickup',
    axis: 'Slab_Cell_Quiet(43,32)'
  },
  {
    cId: 61,
    act: 3,
    type: 3,
    scene: '第三幕远野右上方_女王门口右侧',
    ev: 0,
    ev1: 'Bone_East_25',
    ev2: 'Collectable Item Pickup',
    axis: 'Bone_East_25(152,8)'
  },
  {
    cId: 62,
    act: 3,
    type: 0,
    scene: '第三幕飞毛腿赛跑',
    ev: 2,
    ev1: 'Sprintmaster_Cave',
    ev2: 'Sprintmaster Race',
    axis: 'Sprintmaster_Cave(50,14)'
  },
  {
    cId: 63,
    act: 3,
    type: 3,
    scene: '第三幕钟心镇上冲',
    ev: 0,
    ev1: 'Belltown',
    ev2: 'Collectable Item Pickup',
    axis: 'Belltown(59,68)'
  },
  {
    cId: 64,
    act: 3,
    type: 0,
    scene: '第三幕雪山洞窟',
    ev: 0,
    ev1: 'Peak_06',
    ev2: 'Heart Piece',
    axis: 'Peak_06(28,182)'
  },
  {
    cId: 65,
    act: 3,
    type: 0,
    scene: '第三幕暗蚀之心任务',
    ev: 2,
    ev1: 'Belltown',
    ev2: 'Destroy Thread Cores',
    axis: '任务提交'
  },
  {
    cId: 66,
    act: 3,
    type: 0,
    scene: '第三幕隐秘猎手任务',
    ev: 2,
    ev1: 'Belltown',
    ev2: 'Ant Trapper',
    axis: '任务提交'
  },
  {
    cId: 67,
    type: 5,
    scene: '忆廊_椅子旁',
    ev: 0,
    ev1: 'Arborium_04',
    ev2: 'moss_berry_fruit',
    axis: 'Arborium_04(72,9)'
  },
  {
    cId: 68,
    type: 5,
    scene: '苔藓洞穴出生点左上',
    ev: 0,
    ev1: 'Tut_02',
    ev2: 'moss_berry_fruit',
    axis: 'Tut_02(140,50)'
  },
  {
    cId: 69,
    type: 5,
    scene: '阿特拉织巢左侧',
    ev: 0,
    ev1: 'Weave_03',
    ev2: 'moss_berry_fruit',
    axis: 'Weave_03(165,28)'
  },
  {
    cId: 70,
    type: 5,
    scene: '苔藓洞穴出生点右上',
    ev: 0,
    ev1: 'Tut_01b',
    ev2: 'moss_berry_fruit',
    axis: 'Tut_01b(74,89)'
  },
  {
    cId: 71,
    type: 5,
    scene: '骸底镇上空_蚊子',
    ev: 1,
    ev1: 'Bonetown',
    ev2: '11',
    axis: 'Bonetown(286,55)'
  },
  {
    cId: 72,
    type: 5,
    scene: '德鲁伊下方_蚊子',
    ev: 1,
    ev1: 'Bone_05b',
    ev2: '12',
    axis: 'Bone_05b(61,25)'
  },
  {
    cId: 73,
    type: 5,
    scene: '漫游者教堂上空_蚊子',
    ev: 1,
    ev1: 'Bonegrave',
    ev2: '13',
    axis: 'Bonegrave(253,39)'
  },
  {
    cId: 74,
    type: 6,
    scene: '深坞_冲刺能力旁',
    ev: 1,
    ev1: '_',
    ev2: '14',
    axis: 'Bone_East_05(35,39)'
  },
  {
    cId: 75,
    type: 6,
    scene: '深坞_车站隐藏墙',
    ev: 1,
    ev1: '_',
    ev2: '15',
    axis: 'Dock_16(52,21)'
  },
  {
    cId: 76,
    type: 6,
    scene: '深坞右下方隐藏房（需飞针）',
    ev: 1,
    ev1: '_',
    ev2: '16',
    axis: 'Dock_03d(102,69)'
  },
  {
    cId: 77,
    type: 6,
    scene: '远野左侧笼子',
    ev: 1,
    ev1: '_',
    ev2: '17',
    axis: 'Bone_East_17b(85,30)'
  },
  {
    cId: 78,
    type: 6,
    scene: '朝圣者憩所右侧门内(需从远野车站隐藏通道进入)',
    ev: 1,
    ev1: '_',
    ev2: '18',
    axis: 'Bone_East_10_Church(182,24)'
  },
  {
    cId: 79,
    type: 6,
    scene: '灰沼_鸦虫湖附近',
    ev: 1,
    ev1: '_',
    ev2: '19',
    axis: 'Greymoor_15b(179,54)'
  },
  {
    cId: 80,
    type: 6,
    scene: '灰沼塔顶',
    ev: 1,
    ev1: '_',
    ev2: '20',
    axis: 'Greymoor_06(26,140)'
  },
  {
    cId: 81,
    type: 6,
    scene: '灰沼_酒馆上方隐藏【色跳蚤】',
    ev: 1,
    ev1: '_',
    ev2: '21',
    axis: 'Greymoor_24(73,13)'
  },
  {
    cId: 82,
    type: 6,
    scene: '壳木林拿爬墙路上',
    ev: 1,
    ev1: '_',
    ev2: '22',
    axis: 'Shellwood_03(26,48)'
  },
  {
    cId: 83,
    type: 6,
    scene: '钟心镇上方钟道顶部',
    ev: 1,
    ev1: '_',
    ev2: '23',
    axis: 'Belltown_04(11,89)'
  },
  {
    cId: 84,
    type: 6,
    scene: '髓骨洞窟左上',
    ev: 1,
    ev1: '_',
    ev2: '24',
    axis: 'Bone_06(101,24)'
  },
  {
    cId: 85,
    type: 6,
    scene: '猎人小径左侧（下劈红豆上去）',
    ev: 1,
    ev1: '_',
    ev2: '25',
    axis: 'Ant_03(42,70)'
  },
  {
    cId: 86,
    type: 6,
    scene: '罪途左侧笼子',
    ev: 1,
    ev1: '_',
    ev2: '26',
    axis: 'Dust_12(30,4)'
  },
  {
    cId: 87,
    type: 6,
    scene: '雪山冻蚤',
    ev: 1,
    ev1: '_',
    ev2: '27',
    axis: 'Peak_05c(248,113)'
  },
  {
    cId: 88,
    type: 6,
    scene: '圣堡工厂下层（全是炸弹的房间）',
    ev: 1,
    ev1: '_',
    ev2: '28',
    axis: 'Under_21(9,16)'
  },
  {
    cId: 89,
    type: 6,
    scene: '圣堡工厂底部（火灵竹林出口）',
    ev: 1,
    ev1: '_',
    ev2: '29',
    axis: 'Under_23(20,24)'
  },
  {
    cId: 90,
    type: 6,
    scene: '蚀阶_车站左侧房间顶部',
    ev: 1,
    ev1: '_',
    ev2: '30',
    axis: 'Coral_35(7,144)'
  },
  {
    cId: 91,
    type: 6,
    scene: '卡拉卡沙川_去往椅子路上',
    ev: 1,
    ev1: '_',
    ev2: '31',
    axis: 'Coral_24(33,45)'
  },
  {
    cId: 92,
    type: 6,
    scene: '沙虫道_门上方隐藏墙',
    ev: 1,
    ev1: '_',
    ev2: '32',
    axis: 'Crawl_06(70,20)'
  },
  {
    cId: 93,
    type: 6,
    scene: '监狱_小房间',
    ev: 1,
    ev1: '_',
    ev2: '33',
    axis: 'Slab_Cell(52,6)'
  },
  {
    cId: 94,
    type: 6,
    scene: '监狱_车站椅子上方',
    ev: 1,
    ev1: '_',
    ev2: '34',
    axis: 'Slab_06(85,28)'
  },
  {
    cId: 95,
    type: 6,
    scene: '忆廊顶部【大跳蚤】',
    ev: 1,
    ev1: '_',
    ev2: '35',
    axis: 'Arborium_08(34,32)'
  },
  {
    cId: 96,
    type: 6,
    scene: '腐殖渠【龙牙跳蚤，救出可解锁全部跳蚤位置】',
    ev: 1,
    ev1: '_',
    ev2: '36',
    axis: 'Bellway_Aqueduct(67,63)'
  },
  {
    cId: 97,
    type: 6,
    scene: '腐汁泽隐藏椅子上方跳蚤',
    ev: 1,
    ev1: '_',
    ev2: '37',
    axis: 'Shadow_10(82,41)'
  },
  {
    cId: 98,
    type: 6,
    scene: '腐汁泽下方隐藏墙',
    ev: 1,
    ev1: '_',
    ev2: '38',
    axis: 'Shadow_28(31,22)'
  },
  {
    cId: 99,
    type: 6,
    scene: '废旧管风琴左侧',
    ev: 1,
    ev1: '_',
    ev2: '39',
    axis: 'Dust_09(6,35)'
  },
  {
    cId: 100,
    type: 6,
    scene: '圣咏殿跳蚤（从餐厅往左走）',
    ev: 1,
    ev1: '_',
    ev2: '40',
    axis: 'Song_14(62,7)'
  },
  {
    cId: 101,
    type: 6,
    scene: '圣咏殿隐藏墙跳蚤（下方隐藏墙有风扇）',
    ev: 1,
    ev1: '_',
    ev2: '41',
    axis: 'Song_11(51,165)'
  },
  {
    cId: 102,
    type: 6,
    scene: '圣歌盟地右侧（需从书库隐藏墙上去）',
    ev: 1,
    ev1: '_',
    ev2: '42',
    axis: 'Library_09(126,101)'
  },
  {
    cId: 103,
    type: 6,
    scene: '书库推箱子',
    ev: 1,
    ev1: '_',
    ev2: '43',
    axis: 'Library_01(49,87)'
  },
  {
    cId: 104,
    type: 7,
    scene: '骨卷轴（远野织女右侧）（90念珠）',
    ev: 3,
    ev1: '_',
    ev2: 'Bone Record Bone_East_14',
    axis: 'Bone_East_14(43,42)'
  },
  {
    cId: 105,
    type: 7,
    scene: '骨卷轴（酒馆右侧水池）',
    ev: 3,
    ev1: '_',
    ev2: 'Bone Record Greymoor_flooded_corridor',
    axis: 'Greymoor_21(73,10)'
  },
  {
    cId: 106,
    type: 7,
    scene: '骨卷轴（工厂拿地图房间）',
    ev: 3,
    ev1: '_',
    ev2: 'Bone Record Understore_Map_Room',
    axis: 'Under_16(72,17)'
  },
  {
    cId: 107,
    type: 7,
    scene: '骨卷轴（火灵竹林最顶端）',
    ev: 3,
    ev1: '_',
    ev2: 'Bone Record Wisp Top',
    axis: 'Wisp_08(11,116)'
  },
  {
    cId: 108,
    type: 7,
    scene: '织者雕像（骸底镇上空）（150念珠）',
    ev: 3,
    ev1: '_',
    ev2: 'Weaver Totem Bonetown_upper_room',
    axis: 'Bonetown(151,70)'
  },
  {
    cId: 109,
    type: 7,
    scene: '织者雕像（壳木林下方，被寄生后可拿）',
    ev: 3,
    ev1: '_',
    ev2: 'Weaver Totem Witch',
    axis: 'Shellwood_25(281,28)'
  },
  {
    cId: 110,
    type: 7,
    scene: '织者雕像（监狱底部）',
    ev: 3,
    ev1: '_',
    ev2: 'Weaver Totem Slab_Bottom',
    axis: 'Slab_12(99,29)'
  },
  {
    cId: 111,
    type: 7,
    scene: '圣咏戒律（骸底镇上方悬崖）（180念珠）',
    ev: 3,
    ev1: '_',
    ev2: 'Seal Chit Aspid_01',
    axis: 'Aspid_01(63,67)'
  },
  {
    cId: 112,
    type: 7,
    scene: '圣咏戒律（白愈厅左侧）',
    ev: 3,
    ev1: '_',
    ev2: 'Seal Chit Ward Corpse',
    axis: 'Ward_02b(54,4)'
  },
  {
    cId: 113,
    type: 7,
    scene: '圣咏戒律（圣歌盟地再寻商贾后购买）',
    ev: 3,
    ev1: '_',
    ev2: 'Seal Chit City Merchant',
    axis: '_'
  },
  {
    cId: 114,
    act: 3,
    type: 7,
    scene: '圣咏戒律（第三幕白愈厅上冲）',
    ev: 3,
    ev1: '_',
    ev2: 'Seal Chit Silk Siphon',
    axis: 'Ward_05(133,6)'
  },
  {
    cId: 115,
    type: 7,
    scene: '符文竖琴（阿特拉织巢右上）（210念珠）',
    ev: 3,
    ev1: '_',
    ev2: 'Weaver Record Weave_08',
    axis: 'Weave_08(42,55)'
  },
  {
    cId: 116,
    type: 7,
    scene: '符文竖琴（远野织巢隐藏）',
    ev: 3,
    ev1: '_',
    ev2: 'Weaver Record Sprint_Challenge',
    axis: 'Bone_East_Weavehome(59,65)'
  },
  {
    cId: 117,
    act: 3,
    type: 7,
    scene: '符文竖琴（第三幕高庭，指挥家身旁）',
    ev: 3,
    ev1: '_',
    ev2: 'Weaver Record Conductor',
    axis: 'Hang_12(18,7)'
  },
  {
    cId: 118,
    act: 3,
    type: 7,
    scene: '神秘蛋（第三幕深渊）（600念珠）',
    ev: 3,
    ev1: '_',
    ev2: 'Ancient Egg Abyss Middle',
    axis: 'Abyss_04(99,51)'
  },
  {
    cId: 119,
    type: 7,
    scene: '圣咏音筒（书库管理员房间）（200念珠）',
    ev: 3,
    ev1: '_',
    ev2: 'Psalm Cylinder Librarian',
    axis: 'Library_08(92,32)'
  },
  {
    cId: 120,
    type: 7,
    scene: '圣咏音筒（白愈厅打完boss向下）',
    ev: 3,
    ev1: '_',
    ev2: 'Psalm Cylinder Ward',
    axis: 'Under_08(70,48)'
  },
  {
    cId: 121,
    type: 7,
    scene: '圣咏音筒（高庭中部澡堂）',
    ev: 3,
    ev1: '_',
    ev2: 'Psalm Cylinder Hang',
    axis: 'Hang_10(73,17)'
  },
  {
    cId: 122,
    type: 7,
    scene: '圣咏音筒（蚀阶小偷购买）',
    ev: 3,
    ev1: '_',
    ev2: 'Psalm Cylinder Grindle',
    axis: 'Coral_42(27,22)'
  },
  {
    cId: 123,
    type: 7,
    scene: '圣咏音筒（书库右上隐藏通道）',
    ev: 3,
    ev1: '_',
    ev2: 'Psalm Cylinder Library Roof',
    axis: 'Library_09(26,13)'
  },
  {
    cId: 124,
    type: 7,
    scene: '圣歌音筒（书库底部，主线必拿）（320念珠）',
    ev: 3,
    ev1: '_',
    ev2: 'Librarian Melody Cylinder',
    axis: 'Library_10(18,5)'
  }
]

