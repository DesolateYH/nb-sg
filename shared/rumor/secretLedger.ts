/**
 * 江湖暗账 —— NPC 之间私下欠的人情账，无向对带正负方向，纯数据。
 *
 * ⚠ 账目金额 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface LedgerEntry {
  a: string
  b: string
  amount: number
}

const IDS = NPC_PROFILES.map((p) => p.id)
const KNOWN = new Set<string>(IDS)

export const LEDGER: readonly LedgerEntry[] = [
  { a: 'huolang', b: 'tiejiang', amount: 5 },
  { a: 'xuanshangpai', b: 'huolang', amount: 3 },
].filter((e) => KNOWN.has(e.a) && KNOWN.has(e.b) && e.a !== e.b)

const key = (a: string, b: string): string => [a, b].sort().join('|')
const BY_KEY = new Map<string, LedgerEntry>(LEDGER.map((e) => [key(e.a, e.b), e]))

const find = (a: unknown, b: unknown): LedgerEntry | null => {
  if (typeof a !== 'string' || typeof b !== 'string' || a === b) return null
  if (!KNOWN.has(a) || !KNOWN.has(b)) return null
  const e = BY_KEY.get(key(a, b))
  return e ? { ...e } : null
}

/** 账目（副本，两序同值），未知给 null */
export function entryOf(a: unknown, b: unknown): LedgerEntry | null {
  return find(a, b)
}

/** 从 a 看 b 的欠账：按存放顺序定正负 */
export function ledgerBalance(a: unknown, b: unknown): number {
  const e = find(a, b)
  if (!e || typeof a !== 'string' || typeof b !== 'string') return 0
  return e.a === a ? e.amount : -e.amount
}

/** 各方涉及的账目数 */
export function ledgerParties(): Record<string, number> {
  const out: Record<string, number> = {}
  for (const e of LEDGER) {
    out[e.a] = (out[e.a] ?? 0) + 1
    out[e.b] = (out[e.b] ?? 0) + 1
  }
  return out
}

/** 是否有账目 */
export function isInLedger(a: unknown, b: unknown): boolean {
  return find(a, b) !== null
}

/** 一行可读，未知给空串 */
export function ledgerLine(a: unknown, b: unknown): string {
  const e = find(a, b)
  return e ? `${a}↔${b}：欠 ${Math.abs(e.amount)}` : ''
}
