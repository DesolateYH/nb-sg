import { describe, it, expect } from 'vitest'
import { ACHIEVE_GROUPS, achieveGroupReadout } from '../shared/achieveGroups'
import { ACHIEVEMENTS } from '../shared/achievement'
import { emptyStats } from '../shared/stats'
import { WAYSTATIONS } from '../shared/waystation'

describe('achieveGroups.ACHIEVE_GROUPS', () => {
  it('every achievement sits in exactly one group', () => {
    const seen = ACHIEVE_GROUPS.flatMap((g) => g.ids)
    expect(new Set(seen).size).toBe(seen.length)
    expect([...seen].sort()).toEqual(ACHIEVEMENTS.map((a) => a.id).sort())
  })

  it('group ids are unique and named', () => {
    expect(new Set(ACHIEVE_GROUPS.map((g) => g.id)).size).toBe(ACHIEVE_GROUPS.length)
    for (const g of ACHIEVE_GROUPS) expect(g.name.length).toBeGreaterThan(0)
  })
})

describe('achieveGroups.achieveGroupReadout', () => {
  it('starts with every group at zero of its size', () => {
    const rows = achieveGroupReadout({ level: 1, stats: emptyStats(), visited: [] })
    expect(rows.map((r) => r.id)).toEqual(ACHIEVE_GROUPS.map((g) => g.id))
    for (const r of rows) {
      expect(r.got).toBe(0)
      expect(r.all).toBe(ACHIEVE_GROUPS.find((g) => g.id === r.id)!.ids.length)
      expect(r.text).toBe(`${r.name} 0/${r.all}`)
    }
  })

  it('counts achieved achievements into their own group only', () => {
    // lv5 属等级组；kill50 属战斗组；其余不达成
    const rows = achieveGroupReadout({
      level: 5, stats: { ...emptyStats(), kills: 50 }, visited: [],
    })
    const byId = Object.fromEntries(rows.map((r) => [r.id, r]))
    const levelId = ACHIEVE_GROUPS.find((g) => g.ids.includes('lv5'))!.id
    const combatId = ACHIEVE_GROUPS.find((g) => g.ids.includes('kill50'))!.id
    expect(byId[levelId].got).toBe(1)
    expect(byId[combatId].got).toBe(1)
    const total = rows.reduce((n, r) => n + r.got, 0)
    expect(total).toBe(2)
  })

  it('a full explorer fills the exploration group', () => {
    const rows = achieveGroupReadout({
      level: 1, stats: emptyStats(), visited: WAYSTATIONS.map((w) => w.id),
    })
    const explore = ACHIEVE_GROUPS.find((g) => g.ids.includes('visitAll'))!.id
    const r = rows.find((x) => x.id === explore)!
    expect(r.got).toBe(r.all)
    expect(r.text).toBe(`${r.name} ${r.all}/${r.all}`)
  })

  it('bad input yields zero rows with the real sizes, no throw', () => {
    for (const bad of [null, undefined, 3, {}]) {
      const rows = achieveGroupReadout(bad as never)
      expect(rows).toHaveLength(ACHIEVE_GROUPS.length)
      for (const r of rows) expect(r.got).toBe(0)
    }
  })
})
