/**
 * 丝之歌（Hollow Knight: Silksong）收集品解析
 *
 * 解析逻辑与收集品判定方式移植自：
 * https://github.com/rainincat/rainincat.github.io
 * 原作者：rainincat
 *
 * 原项目未声明开源许可证，此处保留完整署名与原项目地址。
 */
import { Decode } from './functions.js'
import { COLLECTIBLE_TYPES, SILKSONG_COLLECTIBLES } from '../data/silksongCollectibles.js'
import { SILKSONG_ABILITIES } from '../data/silksongAbilities.js'
import { SILKSONG_CRESTS } from '../data/silksongCrests.js'
import { SILKSONG_EVERBLOOM } from '../data/silksongEverbloom.js'
import { SILKSONG_SKILLS } from '../data/silksongSkills.js'
import { SILKSONG_TOOLS } from '../data/silksongTools.js'
import { SILKSONG_MEMENTOS } from '../data/silksongMementos.js'
import {
  SILKSONG_CRAFT_KIT_UPGRADES,
  SILKSONG_NEEDLE_UPGRADES,
  SILKSONG_SILK_HEARTS,
  SILKSONG_TOOL_POUCH_UPGRADES,
} from '../data/silksongUpgrades.js'

export const SILKSONG_ACCEPT = '.json,.dat,.txt'

/**
 * ev = 1 时使用的存档购买 / 解救标记。
 * 键为收集品数据中的 ev2，值为 playerData 中对应的字段名。
 */
const PURCHASED_FLAGS = {
  1: 'PurchasedBonebottomHeartPiece',
  2: 'PurchasedBonebottomToolMetal',
  3: 'PurchasedPilgrimsRestMemoryLocket',
  4: 'PurchasedBelltownMemoryLocket',
  5: 'PurchasedBelltownSpoolSegment',
  6: 'MerchantEnclaveShellFragment',
  7: 'purchasedGrindleSpoolPiece',
  8: 'MetCaravanTroupeLeaderJudge',
  9: 'MerchantEnclaveToolMetal',
  10: 'MerchantEnclaveSpoolPiece',
  11: 'bonetownAspidBerryCollected',
  12: 'mosstownAspidBerryCollected',
  13: 'bonegraveAspidBerryCollected',
  14: 'SavedFlea_Bone_East_05',
  15: 'SavedFlea_Dock_16',
  16: 'SavedFlea_Dock_03d',
  17: 'SavedFlea_Bone_East_17b',
  18: 'SavedFlea_Bone_East_10_Church',
  19: 'SavedFlea_Greymoor_15b',
  20: 'SavedFlea_Greymoor_06',
  21: 'CaravanLechSaved',
  22: 'SavedFlea_Shellwood_03',
  23: 'SavedFlea_Belltown_04',
  24: 'SavedFlea_Bone_06',
  25: 'SavedFlea_Ant_03',
  26: 'SavedFlea_Dust_12',
  27: 'SavedFlea_Peak_05c',
  28: 'SavedFlea_Under_21',
  29: 'SavedFlea_Under_23',
  30: 'SavedFlea_Coral_35',
  31: 'SavedFlea_Coral_24',
  32: 'SavedFlea_Crawl_06',
  33: 'SavedFlea_Slab_Cell',
  34: 'SavedFlea_Slab_06',
  35: 'tamedGiantFlea',
  36: 'MetTroupeHunterWild',
  37: 'SavedFlea_Shadow_10',
  38: 'SavedFlea_Shadow_28',
  39: 'SavedFlea_Dust_09',
  40: 'SavedFlea_Song_14',
  41: 'SavedFlea_Song_11',
  42: 'SavedFlea_Library_09',
  43: 'SavedFlea_Library_01',
}

/** 收集品类型 → 结果列表键名 */
const TYPE_TO_LIST = {
  [COLLECTIBLE_TYPES.HEART]: 'heart',
  [COLLECTIBLE_TYPES.SILK]: 'silk',
  [COLLECTIBLE_TYPES.BOX]: 'box',
  [COLLECTIBLE_TYPES.METAL]: 'metal',
  [COLLECTIBLE_TYPES.BERRY]: 'berry',
  [COLLECTIBLE_TYPES.FLEA]: 'flea',
  [COLLECTIBLE_TYPES.RELIC]: 'relic',
}

/** 需要用 StoryEvents 交叉判断（可能出现“疑似BUG”）的类型 */
const STORY_EVENT_TYPES = [
  COLLECTIBLE_TYPES.HEART,
  COLLECTIBLE_TYPES.SILK,
  COLLECTIBLE_TYPES.BOX,
]

function createEmptyLists() {
  return {
    heart: [],
    silk: [],
    box: [],
    metal: [],
    berry: [],
    flea: [],
    relic: [],
    skill: [],
    ability: [],
    crest: [],
    silkheart: [],
    needle: [],
    pouch: [],
    craftkit: [],
    tool: [],
    everbloom: [],
    memento: [],
  }
}

/**
 * 解析存档 JSON 文本，返回分类后的收集品状态。
 *
 * @param {string} text 存档 JSON 文本
 * @returns {{
 *   lists: Record<string, Array<{cId: number, scene: string, axis: string, status: string}>>,
 *   quantities: {heart: number, silk: number, box: number},
 *   total: number
 * }}
 */
export function parseSilksongSaveText(text) {
  let save
  try {
    save = JSON.parse(text)
  } catch {
    throw new Error('文件内容不是有效的 JSON，请确认选择的是丝之歌存档（user1~4.dat 或对应的 json 文件）')
  }

  if (!save || typeof save !== 'object' || !save.playerData || typeof save.playerData !== 'object') {
    throw new Error('未找到 playerData，这看起来不是丝之歌存档（也可能是前作《空洞骑士》的存档）')
  }

  return analyzeSave(save)
}

/**
 * 从 .dat 文件字节中读取存档文本。
 * 部分平台（如 Switch）的存档不加密，会直接以 JSON 文本保存，这里一并兼容。
 *
 * @param {Uint8Array} bytes
 * @returns {string}
 */
export function decodeSilksongSaveBytes(bytes) {
  const rawText = new TextDecoder('utf-8').decode(bytes)
  if (rawText.replace(/^\uFEFF/, '').trimStart().startsWith('{')) {
    return rawText
  }

  try {
    const decoded = Decode(bytes)
    if (decoded.replace(/^\uFEFF/, '').trimStart().startsWith('{')) {
      return decoded
    }
  } catch {
    // 落到下面统一抛出更友好的错误
  }

  throw new Error('无法解密该 .dat 文件，请确认是丝之歌的 user1~4.dat 存档；Switch 等未加密存档可直接改名为 .json 后解析')
}

function analyzeSave(save) {
  const playerData = save.playerData
  const storyEvents = Array.isArray(playerData.StoryEvents) ? playerData.StoryEvents : []
  const hasStoryEvents = Array.isArray(playerData.StoryEvents)
  const persistentList = save.sceneData?.persistentBools?.serializedList ?? []
  const quests = playerData.QuestCompletionData?.savedData ?? []
  const relics = playerData.Relics?.savedData ?? []

  const lists = createEmptyLists()
  const tools = playerData.Tools?.savedData
  const crests = playerData.ToolEquips?.savedData
  const visitedScenes = new Set(Array.isArray(playerData.scenesVisited) ? playerData.scenesVisited : [])
  let equipmentTotal = 0

  if (Array.isArray(tools)) {
    lists.skill = buildEquipmentList(SILKSONG_SKILLS, tools)
    equipmentTotal += SILKSONG_SKILLS.length
    lists.tool = buildToolList(SILKSONG_TOOLS, tools)
    equipmentTotal += SILKSONG_TOOLS.length
  }

  lists.ability = buildAbilityList(SILKSONG_ABILITIES, playerData)
  equipmentTotal += SILKSONG_ABILITIES.length

  if (Array.isArray(crests)) {
    lists.crest = buildEquipmentList(SILKSONG_CRESTS, crests)
    equipmentTotal += SILKSONG_CRESTS.length
  }

  lists.silkheart = SILKSONG_SILK_HEARTS.map((item) => ({
    cId: item.cId,
    name: item.name,
    scene: item.scene,
    description: item.description,
    axis: item.scene,
    status: visitedScenes.has(item.flag) ? '已完成' : '未完成',
  }))
  equipmentTotal += SILKSONG_SILK_HEARTS.length

  lists.needle = SILKSONG_NEEDLE_UPGRADES.map((item) => ({
    cId: item.cId,
    act: item.act,
    name: item.name,
    scene: item.scene,
    description: item.description,
    axis: item.scene,
    status: (playerData.nailUpgrades ?? 0) >= item.min ? '已完成' : '未完成',
  }))
  equipmentTotal += SILKSONG_NEEDLE_UPGRADES.length

  lists.pouch = buildFlagItems(SILKSONG_TOOL_POUCH_UPGRADES, {
    playerData,
    persistentList,
    quests,
  })
  equipmentTotal += SILKSONG_TOOL_POUCH_UPGRADES.length

  lists.craftkit = buildFlagItems(SILKSONG_CRAFT_KIT_UPGRADES, {
    playerData,
    persistentList,
    quests,
  })
  equipmentTotal += SILKSONG_CRAFT_KIT_UPGRADES.length

  lists.everbloom = SILKSONG_EVERBLOOM.map((item) => {
    const entry = playerData.Collectables?.savedData?.find(
      (record) => record?.Name === item.collectable,
    )
    return {
      cId: item.cId,
      act: item.act,
      name: item.name,
      scene: item.scene,
      description: item.description,
      axis: item.scene,
      status: Number(entry?.Data?.Amount) > 0 ? '已完成' : '未完成',
    }
  })
  equipmentTotal += SILKSONG_EVERBLOOM.length

  const mementoDeposits = new Set(
    (playerData.MementosDeposited?.savedData ?? [])
      .filter((entry) => entry?.Data?.IsDeposited)
      .map((entry) => entry.Name),
  )
  lists.memento = SILKSONG_MEMENTOS.map((item) => ({
    cId: item.cId,
    act: item.act,
    name: item.name,
    scene: item.scene,
    description: item.description,
    axis: '钟居',
    completion: false,
    status: item.internalIds.some((id) => mementoDeposits.has(id)) ? '已完成' : '未完成',
  }))
  equipmentTotal += SILKSONG_MEMENTOS.length

  const quantities = {
    heart: 0,
    silk: 0,
    box: 0,
  }

  if (hasStoryEvents) {
    for (const event of storyEvents) {
      if (event?.EventType === COLLECTIBLE_TYPES.HEART) {
        quantities.heart++
      } else if (event?.EventType === COLLECTIBLE_TYPES.SILK) {
        quantities.silk++
      } else if (event?.EventType === COLLECTIBLE_TYPES.BOX) {
        quantities.box++
      }
    }
  }

  for (const collectible of SILKSONG_COLLECTIBLES) {
    const obtained = isObtained(collectible, {
      playerData,
      persistentList,
      quests,
      relics,
    })

    let matchedStoryEvent = false
    if (STORY_EVENT_TYPES.includes(collectible.type)) {
      matchedStoryEvent = hasStoryEvents
        ? storyEvents.some(
            (event) =>
              event?.EventType === collectible.type && event?.SceneName === collectible.ev1,
          )
        : obtained
    } else {
      matchedStoryEvent = obtained
    }

    let status = '未完成'
    if (obtained && matchedStoryEvent) {
      status = '已完成'
    } else if (obtained && !matchedStoryEvent) {
      status = '疑似BUG'
    }

    let scene = collectible.scene
    if (status === '疑似BUG') {
      if ([5, 8].includes(collectible.cId)) {
        scene += '——可能已在小偷处购买'
      } else if (collectible.cId === 25) {
        scene += '——可能已在其它地方购买'
      }
    }

    const listKey = TYPE_TO_LIST[collectible.type]
    if (listKey) {
      lists[listKey].push({
        cId: collectible.cId,
        act: collectible.act,
        mapUnavailable: collectible.mapUnavailable,
        scene,
        axis: collectible.axis,
        status,
      })
    }
  }

  return {
    lists,
    quantities,
    total: SILKSONG_COLLECTIBLES.length + equipmentTotal,
  }
}

function buildEquipmentList(definitions, savedData) {
  return definitions.map((item) => {
    const record = savedData.find((entry) => entry?.Name === item.internalName)
    const obtained = record ? Boolean(record.Data?.IsUnlocked) : Boolean(item.defaultOwned)
    return {
      cId: item.cId,
      act: item.act,
      mapUnavailable: item.mapUnavailable,
      name: item.name,
      scene: item.scene,
      description: item.description,
      axis: item.axis,
      status: obtained ? '已完成' : '未完成',
    }
  })
}

function buildAbilityList(definitions, playerData) {
  return definitions.map((item) => ({
    cId: item.cId,
    act: item.act,
    mapUnavailable: item.mapUnavailable,
    name: item.name,
    scene: item.scene,
    description: item.description,
    axis: item.axis,
    status: playerData?.[item.flag] ? '已完成' : '未完成',
  }))
}

function buildToolList(definitions, savedData) {
  return definitions.map((item) => {
    const obtained = item.internalNames.some((name) =>
      savedData.some((entry) => entry?.Name === name && entry?.Data?.IsUnlocked),
    )
    return {
      cId: item.cId,
      act: item.act,
      name: item.name,
      scene: item.scene,
      description: item.description,
      notes: item.notes || [],
      axis: item.axis,
      completion: item.completion !== false,
      status: obtained ? '已完成' : '未完成',
    }
  })
}

function buildFlagItems(definitions, { playerData, persistentList, quests }) {
  return definitions.map((item) => {
    let obtained = false
    if (item.flag) obtained ||= Boolean(playerData?.[item.flag])
    if (item.quest) {
      const quest = quests.find((entry) => entry?.Name === item.quest)
      obtained ||= Boolean(quest?.Data?.IsCompleted)
    }
    if (item.minFlag) obtained ||= (playerData?.[item.minFlag] ?? 0) >= item.min
    if (item.sceneBool) {
      const [scene, id] = item.sceneBool
      obtained ||= Boolean(
        persistentList.find((entry) => entry?.SceneName === scene && entry?.ID === id)?.Value,
      )
    }
    return {
      cId: item.cId,
      act: item.act,
      name: item.name,
      scene: item.scene,
      description: item.description,
      axis: item.scene,
      status: obtained ? '已完成' : '未完成',
    }
  })
}

function isObtained(collectible, context) {
  const { playerData, persistentList, quests, relics } = context

  if (collectible.ev === 0) {
    const flag = persistentList.find(
      (item) => item?.SceneName === collectible.ev1 && item?.ID === collectible.ev2,
    )
    return Boolean(flag?.Value)
  }

  if (collectible.ev === 1) {
    const field = PURCHASED_FLAGS[collectible.ev2]
    return field ? Boolean(playerData[field]) : false
  }

  if (collectible.ev === 2) {
    const quest = quests.find((item) => item?.Name === collectible.ev2)
    return Boolean(quest?.Data?.IsCompleted && quest?.Data?.WasEverCompleted)
  }

  if (collectible.ev === 3) {
    const relic = relics.find((item) => item?.Name === collectible.ev2)
    return Boolean(relic?.Data?.IsCollected)
  }

  return false
}
