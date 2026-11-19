import { describe, it, expect } from 'vitest'
import { pickHealTarget, type HealCandidate } from '../shared/combat'

function cand(id: string, hp: number, maxHp = 100, x = 0): HealCandidate {
  return { id, x, y: 0, hp, maxHp, dead: false }
}

describe('满血目标不该吃掉单体治疗', () => {
  it('全员满血时返回 null，不把治疗浪费在空气上', () => {
    expect(pickHealTarget([cand('full', 100)], 0, 0, 500)).toBeNull()
  })

  it('满血的人不会被选中，残血队友照常吃到治疗', () => {
    const got = pickHealTarget(
      [cand('full', 100), cand('hurt', 30, 100, 1)], 0, 0, 500,
    )
    expect(got).toBe('hurt')
  })

  it('没有满血候选时行为不变（按最残血挑）', () => {
    expect(pickHealTarget([cand('a', 80), cand('b', 20, 100, 1)], 0, 0, 500)).toBe('b')
  })
})
