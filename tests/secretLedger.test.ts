import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  LEDGER, entryOf, ledgerBalance, ledgerLine, ledgerParties, isInLedger,
} from '../shared/rumor/secretLedger'

const ids = NPC_PROFILES.map((p) => p.id)

describe('江湖暗账', () => {
  it('账目双方都是有效 NPC，且无自账', () => {
    expect(LEDGER.length).toBeGreaterThan(0)
    for (const e of LEDGER) {
      expect(ids).toContain(e.a)
      expect(ids).toContain(e.b)
      expect(e.a).not.toBe(e.b)
    }
  })

  it('entryOf 两序同值，未知给 null', () => {
    const e = LEDGER[0]
    expect(entryOf(e.a, e.b)).toEqual(entryOf(e.b, e.a))
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(entryOf(bad, ids[0])).toBeNull()
      expect(ledgerBalance(bad, ids[0])).toBe(0)
      expect(ledgerLine(bad, ids[0])).toBe('')
      expect(isInLedger(bad, ids[0])).toBe(false)
    }
    expect(entryOf(ids[0], ids[0])).toBeNull()
  })

  it('ledgerBalance 从 a 看 b 的欠账，有正负号', () => {
    const e = LEDGER[0]
    expect(ledgerBalance(e.a, e.b)).toBe(e.amount)
    expect(ledgerBalance(e.b, e.a)).toBe(-e.amount)
  })

  it('ledgerParties 列账目双方', () => {
    const parties = ledgerParties()
    for (const id of ids) expect(typeof parties[id] === 'number' || parties[id] === undefined).toBe(true)
  })

  it('isInLedger 只认有账目的对，ledgerLine 含金额', () => {
    const e = LEDGER[0]
    expect(isInLedger(e.a, e.b)).toBe(true)
    expect(isInLedger(e.a, e.a)).toBe(false)
    expect(ledgerLine(e.a, e.b)).toContain(String(Math.abs(e.amount)))
  })
})
