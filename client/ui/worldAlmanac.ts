/**
 * 九域志（世界内容目录的玩家可见读数）——给 Menu 驿站页用的一行卷目。
 *
 * 552 个 shared/world/ 模块原本只有各自的单测，没有生产消费者；
 * worldContentCatalog.ts 把它们静态汇聚成目录，这里再把目录变成玩家
 * 看得见的一句「第几卷 · 卷名 · 内容样例」。只吃 (踏勘数, 时间)，
 * 两端同算、不进协议存档。
 *
 * ⚠ 轮换周期与文案格式 demo 自创，官方无此数据。
 */
import {
  WORLD_CONTENT, worldModuleByKey, type WorldContentEntry,
} from '../../shared/world/worldContentCatalog'

/** 每 8 秒翻一卷；552 卷约 73 分钟走完一轮 */
export const ALMANAC_CYCLE_MS = 8000

export interface AlmanacRow {
  key: string
  title: string
  sample: string
  count: number
}

/** 目录条数（也就是本批世界内容模块数） */
export function almanacTotal(): number { return WORLD_CONTENT.length }

/** 全部 key，按目录顺序 */
export function almanacKeys(): string[] { return WORLD_CONTENT.map((r) => r.key) }

function toRow(r: WorldContentEntry | null): AlmanacRow | null {
  if (!r) return null
  return { key: r.key, title: r.title, sample: r.sample, count: r.count }
}

/** 按 key 精确查卷（未知/原型链键给 null） */
export function almanacByKey(key: unknown): AlmanacRow | null {
  return toRow(worldModuleByKey(key))
}

/** 按目录下标查卷，越界/非整数给 null */
export function almanacAt(index: unknown): AlmanacRow | null {
  if (!Number.isSafeInteger(index) || (index as number) < 0 || (index as number) >= WORLD_CONTENT.length) return null
  return toRow(WORLD_CONTENT[(index as number)])
}

/**
 * 卷号下标：踏勘过的驿站数 + 时间推进，整周期回绕。
 * 坏踏勘数当 0、坏时间当 0，保证任何输入都能落到合法下标。
 */
export function almanacIndex(visitedCount: unknown, nowMs: number): number {
  const n = WORLD_CONTENT.length
  const visited = Number.isSafeInteger(visitedCount) && (visitedCount as number) > 0
    ? (visitedCount as number) : 0
  const tick = Number.isFinite(nowMs) && nowMs >= 0 ? Math.floor(nowMs / ALMANAC_CYCLE_MS) : 0
  return (visited % n + tick % n) % n
}

/** 驿站页那行字。坏输入退化到第一卷；玩家可控内容由 Menu 用 esc 再转义 */
export function worldAlmanacLine(visitedCount: unknown, nowMs: number): string {
  const i = almanacIndex(visitedCount, nowMs)
  const r = almanacAt(i)
  if (!r) return ''
  return `九域志·卷${i + 1}/${almanacTotal()} ${r.title}：${r.sample}（${r.count} 条）`
}
