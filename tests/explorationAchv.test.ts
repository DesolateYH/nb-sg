import { describe, it, expect } from 'vitest'
import {
  ACHIEVEMENTS, achievedIds, achieved, type AchieveInput,
} from '../shared/achievement'
import { WAYSTATIONS } from '../shared/waystation'
import { emptyStats } from '../shared/stats'

const base = (visited: string[]): AchieveInput => ({
  level: 1, stats: emptyStats(), visited,
})
const first = (n: number) => WAYSTATIONS.slice(0, n).map((w) => w.id)

describe('探索成就', () => {
  it('新增两条按踏勘驿站数分档的探索成就，id 与名字都不重名', () => {
    const ids = ACHIEVEMENTS.map((a) => a.id)
    expect(ids).toContain('visit3')
    expect(ids).toContain('visit7')
    expect(new Set(ids).size).toBe(ids.length)
    expect(new Set(ACHIEVEMENTS.map((a) => a.name)).size).toBe(ACHIEVEMENTS.length)
  })

  it('每条说明里写死了数字，目标是正数', () => {
    for (const id of ['visit3', 'visit7']) {
      const a = ACHIEVEMENTS.find((x) => x.id === id)!
      expect(/\d/.test(a.desc)).toBe(true)
      expect(a.progress(base([])).need).toBeGreaterThan(0)
    }
  })

  it('踏勘 3 座拿到 visit3，踏勘 7 座再拿到 visit7', () => {
    const before = achievedIds(base(first(2)))
    expect(before).not.toContain('visit3')
    const at3 = achievedIds(base(first(3)))
    expect(at3).toContain('visit3')
    expect(at3).not.toContain('visit7')
    const at7 = achievedIds(base(first(7)))
    expect(at7).toContain('visit3')
    expect(at7).toContain('visit7')
  })

  it('对着真驿站表数，重复/未知 id 不凑数 —— 与 visit5 同一条判据', () => {
    const visit3 = ACHIEVEMENTS.find((a) => a.id === 'visit3')!
    expect(visit3.progress(base(['cun', 'cun', 'cun']))).toEqual({ got: 1, need: 3 })
    expect(visit3.progress(base(['cun', 'nope', 'toString']))).toEqual({ got: 1, need: 3 })
    expect(achieved(visit3, base(['cun', 'cun', 'cun']))).toBe(false)
  })

  it('踏勘全部九座时两条都拿到，与既有的 visit5/visitAll 并存', () => {
    const all = first(WAYSTATIONS.length)
    const ids = achievedIds(base(all))
    for (const id of ['visit3', 'visit5', 'visit7', 'visitAll']) expect(ids).toContain(id)
  })
})
