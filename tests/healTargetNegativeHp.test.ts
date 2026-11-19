import { describe, it, expect } from 'vitest'
import { pickHealTarget, type HealCandidate } from '../shared/combat'

function cand(id: string, hp: number, x = 0): HealCandidate {
  return { id, x, y: 0, hp, maxHp: 100, dead: false }
}

describe('单体治疗的候选守门', () => {
  it('负血量的坏候选不会被当成最残血选中', () => {
    const got = pickHealTarget(
      [cand('corrupt', -999), cand('real', 5, 1)], 0, 0, 500,
    )
    expect(got).toBe('real')
  })

  it('零血但未标记死亡的坏候选也不参与', () => {
    expect(pickHealTarget([cand('zero', 0)], 0, 0, 500)).toBeNull()
  })

  it('正常残血目标照常选中', () => {
    expect(pickHealTarget([cand('a', 80), cand('b', 20, 1)], 0, 0, 500)).toBe('b')
  })
})
