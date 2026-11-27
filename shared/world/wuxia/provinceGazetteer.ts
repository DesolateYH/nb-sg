/**
 * 九域方志 —— 把既有 PROVINCES 表包装成一张可供「方志 / 世界地图侧栏」逐行读的索引。
 *
 * 全部由 PROVINCES 现派生：域名、地貌、势力、格位都从那一张表取，不另抄一份常量，
 * 所以九域改一处这里自动跟。分区 / 城镇 / 地标那条「两端现算、不进协议不进存档」
 * 的论证原样适用。⚠ 九域的名字 / 地貌 / 势力出自 run5 蓝图（demo 自创），非官方数据。
 *
 * 对外一律返回副本：共享表冻结到元素，避免调用方改写后污染下一次读取。
 */
import { PROVINCES, type Province } from '../provinces'

export interface GazetteerEntry {
  id: string
  name: string
  col: number
  row: number
  biome: string
  faction: string
}

function entryOf(p: Province): GazetteerEntry {
  return {
    id: p.id, name: p.name, col: p.col, row: p.row,
    biome: p.biome, faction: p.faction,
  }
}

const _ENTRIES: GazetteerEntry[] = PROVINCES.map(entryOf)
for (const e of _ENTRIES) Object.freeze(e)
/** 九域方志（按 row-major）。冻结到元素，勿直接写 */
export const GAZETTEER: readonly GazetteerEntry[] = Object.freeze(_ENTRIES)

/** 按 id 查方志条目。id 是不受信任输入，非字符串返回 null，命中返回副本 */
export function gazetteerOf(id: unknown): GazetteerEntry | null {
  if (typeof id !== 'string') return null
  const found = GAZETTEER.find((e) => e.id === id)
  return found ? { ...found } : null
}

/** 按行号筛方志条目。行号越界 / 非整数返回空数组，命中返回副本数组 */
export function gazetteerInRow(row: number): GazetteerEntry[] {
  if (!Number.isInteger(row) || row < 0 || row > 2) return []
  return GAZETTEER.filter((e) => e.row === row).map((e) => ({ ...e }))
}

/** 方志的一行摘要文案：域名·地貌（势力）。未知 id 返回空串 */
export function gazetteerLine(id: unknown): string {
  const e = gazetteerOf(id)
  return e ? `${e.name}·${e.biome}（${e.faction}）` : ''
}
