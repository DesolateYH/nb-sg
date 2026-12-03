import { describe, expect, it } from 'vitest'
import { regionDailyGoal, regionGoals } from '../shared/world/regionDailyGoal'
import { REGIONS, regionAt } from '../shared/world/regions'
import { WAYSTATIONS } from '../shared/waystation'
import { MOB_SPAWNS } from '../shared/mobs'
import { GATHER_NODES } from '../shared/gather'

describe('regionGoals', () => {
  it('未知 / 非字符串分区返回 null（含原型链键）', () => {
    expect(regionGoals(undefined, [])).toBeNull()
    expect(regionGoals(3, [])).toBeNull()
    expect(regionGoals('nope', [])).toBeNull()
    expect(regionGoals('toString', [])).toBeNull()
    expect(regionGoals('__proto__', [])).toBeNull()
  })

  it('每个分区至少有一条目标，且不含 NaN / undefined', () => {
    for (const r of REGIONS) {
      const goals = regionGoals(r.id, [])!
      expect(goals.length).toBeGreaterThan(0)
      for (const g of goals) expect(g).not.toMatch(/NaN|undefined/)
    }
  })

  it('踏勘驿站的进度与本带驿站数、已踏勘数一致，无驿站的带不出现该条', () => {
    for (const r of REGIONS) {
      const stations = WAYSTATIONS.filter((w) => regionAt(w.x, w.y)?.id === r.id)
      const goals = regionGoals(r.id, WAYSTATIONS.map((w) => w.id))!
      const line = goals.find((g) => g.startsWith('踏勘驿站'))
      if (stations.length === 0) {
        expect(line).toBeUndefined()
      } else {
        expect(line).toBe(`踏勘驿站 ${stations.length}/${stations.length}`)
        const none = regionGoals(r.id, [])!.find((g) => g.startsWith('踏勘驿站'))
        expect(none).toBe(`踏勘驿站 0/${stations.length}`)
      }
    }
  })

  it('已踏勘列表里的脏值被忽略，非数组视为空', () => {
    const bamboo = regionGoals('bamboo', 'cun')!
    expect(bamboo.find((g) => g.startsWith('踏勘驿站'))).toBe('踏勘驿站 0/1')
    const mixed = regionGoals('bamboo', [42, null, 'cun', { id: 'cun' }])!
    expect(mixed.find((g) => g.startsWith('踏勘驿站'))).toBe('踏勘驿站 1/1')
  })

  it('采集目标的材料种数与本带采集点的种类一致，精英数与本带精英数一致', () => {
    for (const r of REGIONS) {
      const items = new Set(GATHER_NODES.filter((n) => regionAt(n.x, n.y)?.id === r.id).map((n) => n.item))
      const elites = MOB_SPAWNS.filter((s) => s.elite && regionAt(s.x, s.y)?.id === r.id).length
      const goals = regionGoals(r.id, [])!
      const gather = goals.find((g) => g.startsWith('采集'))
      expect(gather?.startsWith(`采集 ${items.size} 种材料`) ?? items.size === 0).toBe(true)
      const elite = goals.find((g) => g.startsWith('留意守关精英'))
      if (elites > 0) expect(elite).toBe(`留意守关精英 ${elites} 只`)
      else expect(elite).toBeUndefined()
    }
  })
})

describe('regionDailyGoal', () => {
  it('按天轮换，day 与 day+条数取到同一条', () => {
    const goals = regionGoals('creek', [])!
    const n = goals.length
    expect(regionDailyGoal('creek', [], 0)).toBe(goals[0])
    expect(regionDailyGoal('creek', [], n)).toBe(goals[0])
    expect(regionDailyGoal('creek', [], 1)).toBe(goals[1 % n])
  })

  it('负数天向前回绕，非安全整数按第 0 天', () => {
    const goals = regionGoals('ruins', [])!
    const n = goals.length
    expect(regionDailyGoal('ruins', [], -1)).toBe(goals[n - 1])
    expect(regionDailyGoal('ruins', [], NaN)).toBe(goals[0])
    expect(regionDailyGoal('ruins', [], 1.5)).toBe(goals[0])
    expect(regionDailyGoal('ruins', [], Infinity)).toBe(goals[0])
  })

  it('未知分区返回 null', () => {
    expect(regionDailyGoal('nope', [], 3)).toBeNull()
  })
})
