import { describe, it, expect, vi, afterEach } from 'vitest'
import { pickHealTarget, type HealCandidate } from '../shared/combat'

/**
 * 性能：pickHealTarget 对每个候选都开方，而比较用的是「血量最少、再比距离」，
 * 平方距离对非负数单调，比较结果完全一致。用 spy 数开方次数。
 */
afterEach(() => vi.restoreAllMocks())

function cands(n: number): HealCandidate[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `p${i}`, x: 10 + i, y: 0, hp: 10 + i, maxHp: 100, dead: false,
  }))
}

describe('pickHealTarget 平方距离早退', () => {
  it('50 个残血候选：挑中最残血的，一次 Math.hypot 都不该调用', () => {
    const spy = vi.spyOn(Math, 'hypot')
    expect(pickHealTarget(cands(50), 0, 0, 5000)).toBe('p0')
    expect(spy).toHaveBeenCalledTimes(0)
  })

  it('血量相同时挑距离近的，不开方', () => {
    const spy = vi.spyOn(Math, 'hypot')
    const list: HealCandidate[] = [
      { id: 'far', x: 200, y: 0, hp: 10, maxHp: 100, dead: false },
      { id: 'near', x: 20, y: 0, hp: 10, maxHp: 100, dead: false },
    ]
    expect(pickHealTarget(list, 0, 0, 500)).toBe('near')
    expect(spy).toHaveBeenCalledTimes(0)
  })

  it('血量相同、距离极小时（平方下溢）仍按真实距离挑最近的', () => {
    vi.spyOn(Math, 'hypot')
    const list: HealCandidate[] = [
      { id: 'A', x: 2e-200, y: 0, hp: 10, maxHp: 100, dead: false },
      { id: 'B', x: 1e-200, y: 0, hp: 10, maxHp: 100, dead: false },
    ]
    expect(pickHealTarget(list, 0, 0, 1)).toBe('B')
  })

  it('射程与死亡过滤仍生效', () => {
    vi.spyOn(Math, 'hypot')
    const list: HealCandidate[] = [
      { id: 'out', x: 900, y: 0, hp: 5, maxHp: 100, dead: false },
      { id: 'dead', x: 10, y: 0, hp: 5, maxHp: 100, dead: true },
      { id: 'ok', x: 30, y: 0, hp: 5, maxHp: 100, dead: false },
    ]
    expect(pickHealTarget(list, 0, 0, 100)).toBe('ok')
  })
})
