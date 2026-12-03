import { describe, it, expect } from 'vitest'
import { achieveTitleOf, ACHIEVE_TITLES } from '../shared/achieveTitle'
import { ACHIEVEMENTS, achieveCount } from '../shared/achievement'
import { emptyStats } from '../shared/stats'
import { WAYSTATIONS } from '../shared/waystation'

describe('achieveTitle.achieveTitleOf', () => {
  it('starts at the lowest title with the next tier and its remaining count', () => {
    const t = achieveTitleOf({ level: 1, stats: emptyStats(), visited: [] })
    expect(t.tier).toBe(0)
    expect(t.title).toBe(ACHIEVE_TITLES[0].title)
    expect(t.got).toBe(0)
    expect(t.nextTitle).toBe(ACHIEVE_TITLES[1].title)
    expect(t.remaining).toBe(ACHIEVE_TITLES[1].min)
  })

  it('counts achieved achievements, not level or raw stats', () => {
    // lv5 + kill50 + elite1 三条达成；noDeath 需击杀满 100，这里不算
    const v = { level: 5, stats: { ...emptyStats(), kills: 50, elites: 1 }, visited: [] }
    expect(achieveCount(v).got).toBe(3)
    const t = achieveTitleOf(v)
    expect(t.got).toBe(3)
    expect(t.tier).toBe(1)
    expect(t.title).toBe(ACHIEVE_TITLES[1].title)
    expect(t.remaining).toBe(ACHIEVE_TITLES[2].min - 3)
  })

  it('tops out with no next tier once every threshold is reached', () => {
    const top = ACHIEVE_TITLES[ACHIEVE_TITLES.length - 1]
    const t = achieveTitleOf({
      level: 25,
      stats: { kills: 200, elites: 10, deaths: 0, bounties: 5 },
      visited: WAYSTATIONS.map((w) => w.id),
    })
    expect(t.got).toBeGreaterThanOrEqual(top.min)
    expect(t.tier).toBe(ACHIEVE_TITLES.length - 1)
    expect(t.title).toBe(top.title)
    expect(t.nextTitle).toBeNull()
    expect(t.remaining).toBe(0)
  })

  it('thresholds are strictly increasing and every tier is reachable', () => {
    for (let i = 1; i < ACHIEVE_TITLES.length; i++) {
      expect(ACHIEVE_TITLES[i].min).toBeGreaterThan(ACHIEVE_TITLES[i - 1].min)
    }
    expect(ACHIEVE_TITLES[ACHIEVE_TITLES.length - 1].min).toBeLessThanOrEqual(ACHIEVEMENTS.length)
  })

  it('bad input degrades to the lowest title without throwing', () => {
    for (const bad of [null, undefined, 42, {}, { level: NaN, stats: emptyStats(), visited: [] }]) {
      const t = achieveTitleOf(bad as never)
      expect(t.tier).toBe(0)
      expect(t.got).toBe(0)
      expect(Number.isFinite(t.remaining)).toBe(true)
    }
  })
})
