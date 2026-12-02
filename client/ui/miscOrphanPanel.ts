/**
 * 万象志面板（纯数据）—— 给 Menu 社交页/角色页供一行玩家可见读数。
 *
 * 431 个 shared/,client/render/,client/ui/ 孤儿模块原本只有各自的单测，没有生产消费者；
 * miscOrphanCatalog.ts 把它们静态汇聚成目录，这里再把目录变成「第几卷 · 卷名 · 样例」。
 * 只吃 (人数, 时间)，两端同算、不进协议存档。
 *
 * ⚠ 轮换周期与文案格式 demo 自创，官方无此数据。
 */
import {
  MISC_ORPHAN_CATALOG, miscOrphanByKey as miscOrphanCatalogByKey, type OrphanEntry,
} from '../../shared/miscOrphanCatalog'

/** 每 8 秒翻一卷 */
export const MISC_ORPHAN_CYCLE_MS = 8000

export interface MiscOrphanRow {
  key: string
  title: string
  sample: string
  count: number
}

/** 目录条数（也就是本批模块数） */
export function miscOrphanTotal(): number { return MISC_ORPHAN_CATALOG.length }

/** 全部 key，按目录顺序 */
export function miscOrphanKeys(): string[] { return MISC_ORPHAN_CATALOG.map((r) => r.key) }

function toRow(r: OrphanEntry | null): MiscOrphanRow | null {
  if (!r) return null
  return { key: r.key, title: r.title, sample: r.sample, count: r.count }
}

/** 按 key 精确查卷（未知/原型链键给 null） */
export function miscOrphanByKey(key: unknown): MiscOrphanRow | null {
  return toRow(miscOrphanCatalogByKey(key))
}

/** 按目录下标查卷，越界/非整数给 null */
export function miscOrphanAt(index: unknown): MiscOrphanRow | null {
  if (!Number.isSafeInteger(index) || (index as number) < 0 || (index as number) >= MISC_ORPHAN_CATALOG.length) return null
  return toRow(MISC_ORPHAN_CATALOG[index as number])
}

/**
 * 卷号下标：在场人数 + 时间推进，整周期回绕。
 * 坏人数当 0、坏时间当 0，保证任何输入都能落到合法下标。
 */
export function miscOrphanIndex(people: unknown, nowMs: number): number {
  const n = MISC_ORPHAN_CATALOG.length
  const count = Number.isSafeInteger(people) && (people as number) > 0 ? (people as number) : 0
  const tick = Number.isFinite(nowMs) && nowMs >= 0 ? Math.floor(nowMs / MISC_ORPHAN_CYCLE_MS) : 0
  return (count % n + tick % n) % n
}

/** 社交页那行字。坏输入退化到第一卷；玩家可控内容由 Menu 用 esc 再转义 */
export function miscOrphanLine(people: unknown, nowMs: number): string {
  const i = miscOrphanIndex(people, nowMs)
  const r = miscOrphanAt(i)
  if (!r) return ''
  return `万象志·卷${i + 1}/${miscOrphanTotal()} ${r.title}：${r.sample}（${r.count} 条）`
}
