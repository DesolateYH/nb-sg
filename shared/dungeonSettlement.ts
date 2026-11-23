import { TICK_RATE } from './constants'
import { dungeonOf, type DungeonId } from './dungeon'
import type { DungeonRun } from './dungeonProgress'
import { computeDungeonReward } from './dungeonReward'
import { layerRewardMul } from './dungeonLayers'

/**
 * 副本结算评级。
 *
 * 奖励（shared/dungeonReward）回答「拿多少」，但一趟打得漂亮不漂亮没有读数。
 * 评级补这最后一层：按用时与死亡数给 S/A/B/C，并把奖励叠上所到层的倍率，
 * 拼成结算页那句话。整条链都是纯函数，读进度快照、不写它。
 *
 * ⚠ par 时间 / 评级门槛 demo 自创。官方数值只认 qq-sanguo-official-data.md。
 */
export type DungeonGrade = 'S' | 'A' | 'B' | 'C'

export interface DungeonSettlement {
  grade: DungeonGrade
  wuzhu: number
  exp: number
  items: string[]
}

/** 标准用时：每层每波给 20 秒。坏副本给一个正数，免得除零 */
export function parTicks(id: DungeonId): number {
  const def = dungeonOf(id)
  if (def === null) return TICK_RATE
  return TICK_RATE * 20 * def.layers * def.wavesPerLayer
}

/**
 * 用时 / 死亡 → 评级。坏输入给最低档 C：宁可低估，不可把半张进度算成 S。
 * S 要零死亡且不超过标准时间；死两次直接 C。
 */
export function gradeFor(run: DungeonRun | null, elapsedTicks: number): DungeonGrade {
  if (!run || typeof run !== 'object') return 'C'
  if (!Number.isFinite(elapsedTicks) || elapsedTicks < 0) return 'C'
  const par = parTicks(run.id)
  const ratio = elapsedTicks / par
  // 死亡数一旦给了脏值（NaN / 无穷 / 负）就按最差处理：把它当 0 会让
  // 半张存档混成「零死亡」拿 S，比低估更糟
  const raw = run.deaths
  if (raw !== undefined && (!Number.isFinite(raw) || raw < 0)) return 'C'
  const deaths = raw === undefined ? 0 : Math.floor(raw)
  if (deaths >= 2) return 'C'
  if (deaths === 0 && ratio <= 1) return 'S'
  if (deaths <= 1 && ratio <= 1.5) return 'A'
  return 'B'
}

/** 只有 cleared 的进度才结算；running / failed / 坏进度返回 null */
export function settleDungeon(run: DungeonRun | null, elapsedTicks: number): DungeonSettlement | null {
  if (!run || typeof run !== 'object' || run.phase !== 'cleared') return null
  const reward = computeDungeonReward(run.id, run.difficulty, 1, false)
  if (reward === null) return null
  const layerMul = layerRewardMul(run.layer)
  return {
    grade: gradeFor(run, elapsedTicks),
    wuzhu: Math.round(reward.wuzhu * layerMul),
    exp: Math.round(reward.exp * layerMul),
    items: reward.items.slice(),
  }
}

/** 结算页那行摘要。坏结算给空串 */
export function settlementText(s: DungeonSettlement | null): string {
  if (!s || typeof s !== 'object') return ''
  if (!Number.isFinite(s.wuzhu) || !Number.isFinite(s.exp)) return ''
  return `${s.grade} 级 · ${Math.floor(s.wuzhu)} 五铢 · ${Math.floor(s.exp)} 经验`
}
