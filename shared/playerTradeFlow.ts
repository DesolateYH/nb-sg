/**
 * 面对面交易的双方确认状态机（纯数据）。
 *
 * 纯函数，两端都能调；不进协议、不进存档。真正的交易握手报文是 tier 4，见 DEFERRED.md。
 * ⚠ 状态划分与「报价变更即作废确认」的防诈骗规则是 demo 自创，官方无此数据。
 *
 * 核心防诈骗点：确认记录的是「确认那一刻的报价版本 revision」。任一方改价后，
 * 双方确认全部作废、状态回到 negotiating —— 否则会出现「我确认后你偷偷换货」。
 */
import { ITEMS } from './items'
import type { ItemId } from './types'

export type TradeParty = 'a' | 'b'

export interface TradeItem {
  itemId: ItemId
  count: number
}

export interface TradeOffer {
  wuzhu: number
  items: readonly TradeItem[]
}

export interface TradeSide {
  offer: TradeOffer
  /** 报价版本号，每次实际变更 +1 */
  revision: number
  /** 确认时锁定的版本号；null = 未确认 */
  confirmedRev: number | null
}

export type TradePhase = 'negotiating' | 'confirming' | 'done' | 'cancelled'

export interface TradeSession {
  phase: TradePhase
  a: TradeSide
  b: TradeSide
}

const EMPTY_OFFER: TradeOffer = { wuzhu: 0, items: [] }

function isParty(p: unknown): p is TradeParty {
  return p === 'a' || p === 'b'
}

/** 把任意报价洗成有效数据：非法金额归 0，未知/原型链物品 id 与非法数量丢弃。 */
function sanitizeOffer(raw: unknown): TradeOffer {
  if (!raw || typeof raw !== 'object') return EMPTY_OFFER
  const o = raw as { wuzhu?: unknown; items?: unknown }
  const wuzhu =
    typeof o.wuzhu === 'number' && Number.isSafeInteger(o.wuzhu) && o.wuzhu >= 0
      ? o.wuzhu
      : 0
  const items: TradeItem[] = []
  if (Array.isArray(o.items)) {
    for (const entry of o.items) {
      if (!entry || typeof entry !== 'object') continue
      const e = entry as { itemId?: unknown; count?: unknown }
      if (typeof e.itemId !== 'string' || !Object.prototype.hasOwnProperty.call(ITEMS, e.itemId)) continue
      if (typeof e.count !== 'number' || !Number.isSafeInteger(e.count) || e.count <= 0) continue
      items.push({ itemId: e.itemId as ItemId, count: e.count })
    }
  }
  return { wuzhu, items }
}

function offersEqual(x: TradeOffer, y: TradeOffer): boolean {
  if (x.wuzhu !== y.wuzhu || x.items.length !== y.items.length) return false
  for (let i = 0; i < x.items.length; i += 1) {
    if (x.items[i].itemId !== y.items[i].itemId || x.items[i].count !== y.items[i].count) return false
  }
  return true
}

export function openTrade(): TradeSession {
  return {
    phase: 'negotiating',
    a: { offer: EMPTY_OFFER, revision: 0, confirmedRev: null },
    b: { offer: EMPTY_OFFER, revision: 0, confirmedRev: null },
  }
}

/** 双方都已确认，且确认时锁定的版本就是当前版本。 */
export function confirmationsValid(s: TradeSession): boolean {
  if (s.phase === 'cancelled') return false
  return (
    s.a.confirmedRev !== null && s.a.confirmedRev === s.a.revision &&
    s.b.confirmedRev !== null && s.b.confirmedRev === s.b.revision
  )
}

/** 提出/修改报价。报价实际变化才生效：版本 +1、双方确认作废、回到 negotiating。 */
export function propose(s: TradeSession, party: TradeParty, offer: unknown): TradeSession {
  if (!isParty(party) || (s.phase !== 'negotiating' && s.phase !== 'confirming')) return s
  const next = sanitizeOffer(offer)
  const side = s[party]
  if (offersEqual(side.offer, next)) return s
  const changed: TradeSide = { offer: next, revision: side.revision + 1, confirmedRev: null }
  if (party === 'a') {
    return { phase: 'negotiating', a: changed, b: { ...s.b, confirmedRev: null } }
  }
  return { phase: 'negotiating', a: { ...s.a, confirmedRev: null }, b: changed }
}

/** 确认当前报价。双方都确认且版本一致即成交（done）。 */
export function confirm(s: TradeSession, party: TradeParty): TradeSession {
  if (!isParty(party) || (s.phase !== 'negotiating' && s.phase !== 'confirming')) return s
  const side = s[party]
  if (side.confirmedRev === side.revision) return s
  const confirmed: TradeSide = { ...side, confirmedRev: side.revision }
  const next: TradeSession =
    party === 'a'
      ? { ...s, a: confirmed, phase: 'confirming' }
      : { ...s, b: confirmed, phase: 'confirming' }
  return confirmationsValid(next) ? { ...next, phase: 'done' } : next
}

/** 取消交易。已成交或已取消的不可再取消。 */
export function cancel(s: TradeSession): TradeSession {
  if (s.phase === 'done' || s.phase === 'cancelled') return s
  return { ...s, phase: 'cancelled' }
}
