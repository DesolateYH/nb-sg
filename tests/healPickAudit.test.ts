import { describe, it, expect } from 'vitest'
import {
  HEAL_AUDIT_CASES, healPickAudit,
} from '../shared/healPickAudit'
import { bestHealPick } from '../shared/healPick'

describe('healPickAudit 平局不变量审计', () => {
  it('审计样例冻结，覆盖四级裁决与坏输入', () => {
    expect(Object.isFrozen(HEAL_AUDIT_CASES)).toBe(true)
    expect(HEAL_AUDIT_CASES.length).toBeGreaterThanOrEqual(5)
    const winners = HEAL_AUDIT_CASES.map((c) => c.expected)
    expect(winners).toContain('near')
    expect(winners).toContain('a')
    expect(winners).toContain(null)
  })

  it('样例表深冻结：case 对象、ranks 数组与 rank 对象都改不动', () => {
    const c = HEAL_AUDIT_CASES[0]
    try { (c as { expected: unknown }).expected = 'far' } catch { /* 严格模式下抛错也算改不动 */ }
    expect(c.expected).toBe('near')
    try { (c.ranks[0] as { score: unknown }).score = 24 } catch { /* 同上 */ }
    expect(c.ranks[0].score).toBe(25)
    try { (c.ranks as unknown[]).push({ id: 'x', hp: 1, score: 0, exact: 0 }) } catch { /* 同上 */ }
    expect(c.ranks.length).toBe(2)
  })

  it('所有样例的期望值与倒序不变性都成立', () => {
    expect(healPickAudit()).toEqual([])
  })

  it('样例的期望值就是 bestHealPick 的实际结果（审计不是空门）', () => {
    for (const c of HEAL_AUDIT_CASES) {
      expect(bestHealPick(c.ranks)).toBe(c.expected)
      expect(bestHealPick([...c.ranks].reverse())).toBe(c.expected)
    }
  })
})
