/**
 * NPC 江湖读数面板（纯数据）——给 `client/render/npc.ts` 的名字牌供一句读数。
 *
 * 3000 个 `shared/social/npcR8d*` 模块原本各写各的、没有任何生产消费者；
 * `npcReadoutCatalog.ts` 把它们汇成一张表，这里再把表变成玩家看得见的文案。
 * 一切只吃 (npcId, 时间)，两端同算、不进协议存档。
 *
 * ⚠ 轮换周期与文案格式 demo 自创，官方无此数据。
 */
import {
  NPC_READOUTS, readoutByKey, type NpcReadout,
} from '../../shared/social/npcReadoutCatalog'

/** 每 8 秒换一条读数；3000 条约 6.7 小时走完一轮 */
export const READOUT_CYCLE_MS = 8000

export interface NpcReadoutLine {
  key: string
  cn: string
  text: string
  level: number
  /** 是否达到该读数自己的门槛 */
  hit: boolean
}

/** 目录条数（也就是本批读数模块数） */
export function readoutTotal(): number {
  return NPC_READOUTS.length
}

/** 全部 key，按菜谱顺序（索引 = 轮次 - 1） */
export function readoutKeys(): string[] {
  return NPC_READOUTS.map((r) => r.key)
}

/** 取指定 NPC 的指定读数；任一环节不合法都给 null */
export function readoutFor(npcId: unknown, key: string): NpcReadoutLine | null {
  const row: NpcReadout | null = readoutByKey(key)
  if (!row) return null
  const v = row.of(npcId)
  if (!v) return null
  return {
    key: row.key, cn: row.cn, text: v.text, level: v.level, hit: row.is(npcId),
  }
}

/** 按目录下标取读数（越界/非整数给 null） */
export function readoutAt(npcId: unknown, index: number): NpcReadoutLine | null {
  if (!Number.isSafeInteger(index) || index < 0 || index >= NPC_READOUTS.length) return null
  return readoutFor(npcId, NPC_READOUTS[index].key)
}

/** 时间 → 目录下标。坏时间退化到 0，整周期回绕，保证每条读数都能轮到 */
export function readoutCycleIndex(nowMs: number): number {
  if (!Number.isFinite(nowMs) || nowMs < 0) return 0
  return Math.floor(nowMs / READOUT_CYCLE_MS) % NPC_READOUTS.length
}

/** NPC 名字牌下那行字。未知 NPC 给空串，永不抛错 */
export function readoutLine(npcId: unknown, nowMs: number): string {
  const r = readoutAt(npcId, readoutCycleIndex(nowMs))
  if (!r) return ''
  return `${r.cn}·${r.text}${r.hit ? ' ★' : ''}`
}
