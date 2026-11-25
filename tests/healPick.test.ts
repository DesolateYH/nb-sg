import { describe, it, expect } from 'vitest'
import { bestHealPick, type HealPickRank } from '../shared/healPick'

const rank = (id: string, hp: number, score: number, exact = 0): HealPickRank =>
  ({ id, hp, score, exact })

/** 单体治疗的平局裁决回归：血量 → 平方距离 → 精确距离 → id，坏候选一律跳过。 */
describe('healPick 平局裁决', () => {
  it('血量不同时只比血量', () => {
    expect(bestHealPick([rank('near', 50, 1), rank('far', 10, 999)])).toBe('far')
  })

  it('血量相同时比平方距离，平方并列时比精确距离', () => {
    expect(bestHealPick([rank('far', 10, 400), rank('near', 10, 25)])).toBe('near')
    expect(bestHealPick([rank('hi', 10, 0, 0.01), rank('lo', 10, 0, 0.001)])).toBe('lo')
  })

  it('完全并列时取 id 字典序小的', () => {
    expect(bestHealPick([rank('b', 10, 25), rank('a', 10, 25)])).toBe('a')
  })

  it('排列无关：同一集合任意顺序都选同一个赢家', () => {
    const list = [rank('c', 10, 25), rank('a', 10, 25), rank('b', 10, 25)]
    for (const perm of [
      list, [list[1], list[0], list[2]], [list[2], list[1], list[0]], [list[0], list[2], list[1]],
    ]) expect(bestHealPick(perm)).toBe('a')
  })

  it('坏输入全部跳过：非数组、null、坏 id、非有限数值', () => {
    expect(bestHealPick(null as unknown as HealPickRank[])).toBeNull()
    expect(bestHealPick([])).toBeNull()
    expect(bestHealPick([null as unknown as HealPickRank])).toBeNull()
    expect(bestHealPick([{ id: 1, hp: 5, score: 0 } as unknown as HealPickRank])).toBeNull()
    expect(bestHealPick([{ id: 'bad', hp: NaN, score: 0 } as HealPickRank])).toBeNull()
    expect(bestHealPick([{ id: 'bad', hp: 5, score: Infinity } as HealPickRank])).toBeNull()
    expect(bestHealPick([
      { id: 'bad', hp: NaN, score: 0 } as HealPickRank, rank('ok', 10, 25),
    ])).toBe('ok')
    expect(bestHealPick([
      rank('ok', 10, 25), { id: 'bad', hp: NaN, score: 0 } as HealPickRank,
    ])).toBe('ok')
  })
})
