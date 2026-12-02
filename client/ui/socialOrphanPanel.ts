/**
 * 江湖志面板（纯数据）—— 给 Menu 社交页/角色页供一行玩家可见读数。
 *
 * 295 个 shared/social/ 孤儿模块原本只有各自的单测，没有生产消费者；
 * socialOrphanCatalog.ts 把它们静态汇聚成目录，这里再把目录变成「第几卷 · 卷名 · 样例」。
 * 只吃 (人数, 时间)，两端同算、不进协议存档。
 *
 * ⚠ 轮换周期与文案格式 demo 自创，官方无此数据。
 */
import {
  SOCIAL_ORPHAN_CATALOG, socialOrphanByKey as socialOrphanCatalogByKey, type OrphanEntry,
} from '../../shared/socialOrphanCatalog'

/** 每 8 秒翻一卷 */
export const SOCIAL_ORPHAN_CYCLE_MS = 8000

export interface SocialOrphanRow {
  key: string
  title: string
  sample: string
  count: number
}

/** 目录条数（也就是本批模块数） */
export function socialOrphanTotal(): number { return SOCIAL_ORPHAN_CATALOG.length }

/** 全部 key，按目录顺序 */
export function socialOrphanKeys(): string[] { return SOCIAL_ORPHAN_CATALOG.map((r) => r.key) }

function toRow(r: OrphanEntry | null): SocialOrphanRow | null {
  if (!r) return null
  return { key: r.key, title: r.title, sample: r.sample, count: r.count }
}

/** 按 key 精确查卷（未知/原型链键给 null） */
export function socialOrphanByKey(key: unknown): SocialOrphanRow | null {
  return toRow(socialOrphanCatalogByKey(key))
}

/** 按目录下标查卷，越界/非整数给 null */
export function socialOrphanAt(index: unknown): SocialOrphanRow | null {
  if (!Number.isSafeInteger(index) || (index as number) < 0 || (index as number) >= SOCIAL_ORPHAN_CATALOG.length) return null
  return toRow(SOCIAL_ORPHAN_CATALOG[index as number])
}

/**
 * 卷号下标：在场人数 + 时间推进，整周期回绕。
 * 坏人数当 0、坏时间当 0，保证任何输入都能落到合法下标。
 */
export function socialOrphanIndex(people: unknown, nowMs: number): number {
  const n = SOCIAL_ORPHAN_CATALOG.length
  const count = Number.isSafeInteger(people) && (people as number) > 0 ? (people as number) : 0
  const tick = Number.isFinite(nowMs) && nowMs >= 0 ? Math.floor(nowMs / SOCIAL_ORPHAN_CYCLE_MS) : 0
  return (count % n + tick % n) % n
}

/** 社交页那行字。坏输入退化到第一卷；玩家可控内容由 Menu 用 esc 再转义 */
export function socialOrphanLine(people: unknown, nowMs: number): string {
  const i = socialOrphanIndex(people, nowMs)
  const r = socialOrphanAt(i)
  if (!r) return ''
  return `江湖志·卷${i + 1}/${socialOrphanTotal()} ${r.title}：${r.sample}（${r.count} 条）`
}
