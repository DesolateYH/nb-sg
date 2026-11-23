import { describe, it, expect } from 'vitest'
import * as ag from '../shared/achieveGuide'
import { emptyStats } from '../shared/stats'
import { WAYSTATIONS } from '../shared/waystation'

describe('achieveGuide.achieveNext', () => {
  it('returns the closest un-achieved achievement with remaining count', () => {
    const r = ag.achieveNext({ level: 1, stats: emptyStats(), visited: [] })
    expect(r).not.toBeNull()
    expect(r!.id).toBeTruthy()
    expect(r!.remaining).toBeGreaterThan(0)
    expect(r!.ratio).toBeGreaterThanOrEqual(0)
    expect(r!.ratio).toBeLessThanOrEqual(1)
  })

  it('ignores achieved ones: max stats but no travel → a visit achievement is next', () => {
    const r = ag.achieveNext({
      level: 25,
      stats: { kills: 200, elites: 10, deaths: 0, bounties: 5 },
      visited: [],
    })
    expect(r).not.toBeNull()
    // 所有踏勘成就 ratio 都是 0，按 needs 最小的并列判定选中 visit3（最近的那条）
    expect(['visit3', 'visit5', 'visit7', 'visitAll']).toContain(r!.id)
  })

  it('returns null only when every achievement is achieved', () => {
    const r = ag.achieveNext({
      level: 25,
      stats: { kills: 200, elites: 10, deaths: 0, bounties: 5 },
      visited: WAYSTATIONS.map((w) => w.id),
    })
    expect(r).toBeNull()
  })

  it('returns null for malformed input, including a non-array visited', () => {
    expect(ag.achieveNext(null as never)).toBeNull()
    expect(ag.achieveNext({} as never)).toBeNull()
    expect(ag.achieveNext({
      level: 25,
      stats: { kills: 200, elites: 10, deaths: 0, bounties: 5 },
      visited: 'bad',
    } as never)).toBeNull()
  })
})
