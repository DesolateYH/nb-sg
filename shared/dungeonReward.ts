import { dungeonOf, type DungeonId } from './dungeon'
import { difficultyOf, type DifficultyId } from './dungeonDifficulty'
import { PARTY_MAX } from './party'
import type { ItemId } from './types'

/**
 * 副本结算奖励。
 *
 * 悬赏给的是「顺手多一份」，副本给的是「一趟的正经产出」：五铢、经验，
 * 外加该副本固定的掉落池。三样都从现有系统取值 —— 货币 / 经验是既有的
 * 账，物品 id 全是 shared/items.ts 里已有的东西，不新建物品。
 *
 * 这里只算**该发多少**，不真的往背包里塞（那是服务端既有结算通道的事，
 * 见 DEFERRED.md）。纯函数、两端同算，因为倍率全来自已加载的定义表。
 *
 * ⚠ 全部数值 demo 自创。官方数值只认 qq-sanguo-official-data.md，
 * 那份文档没有副本奖励体系。量级压着「一趟值不值」定：外带副本按入口
 * 等级与层数线性放大，首通 1.5 倍、噩梦 2.5 倍。
 */
export interface DungeonReward {
  wuzhu: number
  exp: number
  /** 这一趟的掉落池（取自该副本固定表） */
  items: ItemId[]
}

/** 每副本固定掉落池，全是既有物品 id，没有新造的东西 */
export const DUNGEON_LOOT: Record<DungeonId, ItemId[]> = {
  zhulin_miyuan: ['zhusun', 'dongwupi'],
  xigu_xianguan: ['lugen', 'dongwupi'],
  guji_youyuan: ['canyu', 'diaopi'],
  luanshi_shenyuan: ['chitiekuang', 'qingshedan'],
}

/** 首通加成。只第一遍给，压着「值得跑一趟」但不压过日常掉落 */
export const FIRST_CLEAR_MUL = 1.5

/**
 * 组队总产出加成：每多一人加 0.2 倍（不是线性 ×人），与既有组队分账
 * 「大于 1、小于人数」同一条理由 —— 拉满人挂机不该变成最优解。
 */
const PARTY_STEP = 0.2

function cleanMembers(n: number): number {
  // 人数只认 >=1 的有限整数，并且夹到既有队伍上限 PARTY_MAX。
  // 0 / 负 / 小数 / NaN / 无穷退回单人；大得离谱的有限数（1e308）若不设上限，
  // partyMul 会溢出成 Infinity，结算把货币 / 经验写成无穷 —— 队伍本来也
  // 不可能超过 PARTY_MAX 人，夹住既符合游戏规则又堵住溢出。
  if (!Number.isFinite(n) || n < 1) return 1
  return Math.min(PARTY_MAX, Math.floor(n))
}

export function computeDungeonReward(
  id: DungeonId,
  difficulty: DifficultyId,
  partySize: number,
  firstClear: boolean,
): DungeonReward | null {
  const def = dungeonOf(id)
  const diff = difficultyOf(difficulty)
  if (def === null || diff === null) return null

  const members = cleanMembers(partySize)
  const partyMul = 1 + (members - 1) * PARTY_STEP
  const clearMul = firstClear ? FIRST_CLEAR_MUL : 1
  const mul = diff.rewardMul * clearMul * partyMul

  return {
    wuzhu: Math.round(40 * def.entryLevel * def.layers * mul),
    exp: Math.round(30 * def.entryLevel * def.layers * mul),
    items: DUNGEON_LOOT[id].slice(),
  }
}

/** 结算页那一行奖励摘要。坏奖励给空串，不画「0 五铢 · 0 经验」骗人 */
export function dungeonRewardText(rw: DungeonReward | null): string {
  if (!rw || typeof rw !== 'object') return ''
  if (!Number.isFinite(rw.wuzhu) || !Number.isFinite(rw.exp)) return ''
  return `${Math.floor(rw.wuzhu)} 五铢 · ${Math.floor(rw.exp)} 经验`
}
