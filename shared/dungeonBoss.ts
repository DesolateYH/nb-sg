import { TICK_RATE } from './constants'
import type { DungeonId } from './dungeon'
import type { ItemId } from './types'

/**
 * 副本 boss 关。
 *
 * 进度状态机（shared/dungeonProgress）把最后一波之后送进 boss 阶段，但
 * boss 自己还有两条规则：残血 / 拖太久会狂暴（逼玩家别磨），以及倒下时
 * 按权重 roll 一件掉落。这里把它们做成纯函数：判定只读传入的血量 / tick，
 * roll 只读传入的随机数，所以服务端真结算与客户端预览能跑出同一个结果。
 *
 * ⚠ 狂暴线 / 计时 / 权重全 demo 自创。官方数值只认 qq-sanguo-official-data.md。
 */
/** 三十秒还没打完就狂暴 —— 与 boss 名字无关的一把通用硬钟 */
export const BOSS_ENRAGE_TICKS = 30 * TICK_RATE

/** 血量低于三成进入狂暴 */
export const BOSS_ENRAGE_HP_RATIO = 0.3

export interface BossLoot {
  item: ItemId
  /** 相对权重，roll 时按累计区间落格 */
  weight: number
}

/** 每张副本的 boss 掉落池，全是既有物品 id */
export const BOSS_LOOT: Record<DungeonId, BossLoot[]> = {
  zhulin_miyuan: [{ item: 'zhusun', weight: 0.6 }, { item: 'dongwupi', weight: 0.4 }],
  xigu_xianguan: [{ item: 'lugen', weight: 0.6 }, { item: 'dongwupi', weight: 0.4 }],
  guji_youyuan: [{ item: 'canyu', weight: 0.6 }, { item: 'diaopi', weight: 0.4 }],
  luanshi_shenyuan: [{ item: 'chitiekuang', weight: 0.6 }, { item: 'qingshedan', weight: 0.4 }],
}

/**
 * 血量或时间任一越线就狂暴。坏输入（NaN / 血上限非正 / 负 tick）一律不
 * 狂暴 —— 宁可放过一次判定，也不能让坏存档把 boss 永远锁在狂暴里。
 */
export function isBossEnraged(hp: number, maxHp: number, ticks: number): boolean {
  if (!Number.isFinite(hp) || hp < 0) return false
  if (!Number.isFinite(maxHp) || maxHp <= 0) return false
  if (!Number.isFinite(ticks) || ticks < 0) return false
  return hp / maxHp < BOSS_ENRAGE_HP_RATIO || ticks > BOSS_ENRAGE_TICKS
}

/** roll ∈ [0,1)，落进哪一段就掉什么；坏 roll / 坏副本返回 null */
export function bossDropRoll(id: DungeonId, roll: number): ItemId | null {
  if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(BOSS_LOOT, id)) return null
  if (!Number.isFinite(roll) || roll < 0 || roll >= 1) return null
  let acc = 0
  for (const loot of BOSS_LOOT[id]) {
    acc += loot.weight
    if (roll < acc) return loot.item
  }
  // 权重表若没归一到 1，末尾兜底返回最后一件，别白给
  const pool = BOSS_LOOT[id]
  return pool.length > 0 ? pool[pool.length - 1].item : null
}

/** boss 血条那行字：百分比 + 狂暴标记。坏输入给空串 */
export function bossHpText(hp: number, maxHp: number, enraged: boolean): string {
  if (!Number.isFinite(hp) || hp < 0 || !Number.isFinite(maxHp) || maxHp <= 0) return ''
  const pct = Math.round((hp / maxHp) * 100)
  return `${pct}%${enraged ? ' · 狂暴' : ''}`
}
