import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  DEBTS, debtOf, debtDue, debtStatus, debtLine, debtCreditors,
} from '../shared/jianghu/jianghuDebt'

describe('江湖债', () => {
  it('债务条目来自 NPC 档案，金额与期限为正', () => {
    const ids = NPC_PROFILES.map((p) => p.id)
    expect(DEBTS.length).toBeGreaterThan(0)
    for (const d of DEBTS) {
      expect(ids).toContain(d.creditor)
      expect(d.amount).toBeGreaterThan(0)
      expect(d.dueTick).toBeGreaterThan(0)
    }
  })

  it('debtOf 按 id 取副本，未知给 null', () => {
    const d = DEBTS[0]
    const got = debtOf(d.id)!
    expect(got).toEqual(d)
    got.amount = -1
    expect(debtOf(d.id)!.amount).not.toBe(-1)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(debtOf(bad)).toBeNull()
      expect(debtDue(bad, 0)).toBe(0)
      expect(debtStatus(bad, 0)).toBe('')
      expect(debtLine(bad)).toBe('')
    }
  })

  it('debtDue 给出剩余 tick，过期为 0', () => {
    const d = DEBTS[0]
    expect(debtDue(d.id, 0)).toBe(d.dueTick)
    expect(debtDue(d.id, d.dueTick)).toBe(0)
    expect(debtDue(d.id, d.dueTick + 100)).toBe(0)
    expect(debtDue(d.id, NaN)).toBe(d.dueTick)
  })

  it('debtStatus 按是否过期分态', () => {
    const d = DEBTS[0]
    expect(debtStatus(d.id, 0)).toBe('unpaid')
    expect(debtStatus(d.id, d.dueTick)).toBe('due')
    expect(debtStatus(d.id, d.dueTick + 1)).toBe('overdue')
    expect(debtStatus('nope', 0)).toBe('')
  })

  it('debtCreditors 列债主，debtLine 含金额', () => {
    expect(debtCreditors()).toContain(DEBTS[0].creditor)
    expect(debtLine(DEBTS[0].id)).toContain(String(DEBTS[0].amount))
  })
})
