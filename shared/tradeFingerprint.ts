/**
 * 交易内容指纹与变更清单（纯数据）。
 *
 * 纯函数，两端都能调；不进协议、不进存档。
 * ⚠ 指纹格式与文案是 demo 自创，官方考据文档没有此类数据。
 * 用途：玩家点「确认」前把当前报价和确认时看到的报价做比对，逐条列出被改了什么，
 * 防「确认后偷偷换货」的诈骗（与 shared/playerTradeFlow 的版本作废互为补充）。
 */
import { ITEMS } from './items'
import type { ItemId } from './types'
import type { TradeOffer } from './playerTradeFlow'

export interface OfferChange {
  kind: 'wuzhu' | 'item-add' | 'item-remove' | 'item-count'
  itemId?: ItemId
  before?: number
  after?: number
  /** 给玩家读的一行说明 */
  text: string
}

/** 把任意报价归一化：丢掉未知/原型链 id 与非法数量，重复 id 合并计数。 */
function normalize(raw: unknown): TradeOffer {
  if (!raw || typeof raw !== 'object') return { wuzhu: 0, items: [] }
  const o = raw as { wuzhu?: unknown; items?: unknown }
  const wuzhu =
    typeof o.wuzhu === 'number' && Number.isSafeInteger(o.wuzhu) && o.wuzhu >= 0 ? o.wuzhu : 0
  const counts = new Map<ItemId, number>()
  if (Array.isArray(o.items)) {
    for (const entry of o.items) {
      if (!entry || typeof entry !== 'object') continue
      const e = entry as { itemId?: unknown; count?: unknown }
      if (typeof e.itemId !== 'string' || !Object.prototype.hasOwnProperty.call(ITEMS, e.itemId)) continue
      if (typeof e.count !== 'number' || !Number.isSafeInteger(e.count) || e.count <= 0) continue
      const id = e.itemId as ItemId
      const merged = (counts.get(id) ?? 0) + e.count
      if (Number.isSafeInteger(merged)) counts.set(id, merged)
    }
  }
  const sorted = [...counts.entries()].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
  return { wuzhu, items: sorted.map(([itemId, count]) => ({ itemId, count })) }
}

function nameOf(id: ItemId): string {
  return ITEMS[id]?.name ?? String(id)
}

/** 稳定指纹：w=五铢; 后接按 id 排序的 i=物品x数量;。顺序无关。 */
export function fingerprint(offer: unknown): string {
  const n = normalize(offer)
  let out = `w=${n.wuzhu};`
  for (const it of n.items) out += `i=${it.itemId}x${it.count};`
  return out
}

/** 两份报价之间发生了什么变化；无变化时返回空数组。 */
export function offerDiff(before: unknown, after: unknown): OfferChange[] {
  const b = normalize(before)
  const a = normalize(after)
  const changes: OfferChange[] = []

  if (b.wuzhu !== a.wuzhu) {
    changes.push({ kind: 'wuzhu', before: b.wuzhu, after: a.wuzhu, text: `五铢 ${b.wuzhu} → ${a.wuzhu}` })
  }

  const bMap = new Map(b.items.map((it) => [it.itemId, it.count]))
  const aMap = new Map(a.items.map((it) => [it.itemId, it.count]))
  const ids = [...new Set([...bMap.keys(), ...aMap.keys()])].sort()
  const adds: OfferChange[] = []
  const removes: OfferChange[] = []
  const counts: OfferChange[] = []

  for (const id of ids) {
    const bc = bMap.get(id)
    const ac = aMap.get(id)
    const name = nameOf(id)
    if (bc === undefined && ac !== undefined) {
      adds.push({ kind: 'item-add', itemId: id, after: ac, text: `新增 ${name} ×${ac}` })
    } else if (bc !== undefined && ac === undefined) {
      removes.push({ kind: 'item-remove', itemId: id, before: bc, text: `移除 ${name} ×${bc}` })
    } else if (bc !== undefined && ac !== undefined && bc !== ac) {
      counts.push({ kind: 'item-count', itemId: id, before: bc, after: ac, text: `${name} ${bc} → ${ac}` })
    }
  }

  return [...changes, ...adds, ...removes, ...counts]
}

/** 确认时看到的报价与当前报价是否已经不同（诈骗判定）。 */
export function isOfferChanged(before: unknown, after: unknown): boolean {
  return fingerprint(before) !== fingerprint(after)
}
