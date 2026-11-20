import { describe, it, expect } from 'vitest'
import * as av from '../shared/achieveView'
import { ACHIEVEMENTS } from '../shared/achievement'
import { emptyStats } from '../shared/stats'

describe('achieveView.achieveRatio', () => {
  const kill50 = ACHIEVEMENTS.find((a) => a.id === 'kill50')!

  it('returns got/need clamped to 0..1', () => {
    expect(av.achieveRatio(kill50, { level: 1, stats: { ...emptyStats(), kills: 25 }, visited: [] })).toBeCloseTo(0.5)
    expect(av.achieveRatio(kill50, { level: 1, stats: { ...emptyStats(), kills: 60 }, visited: [] })).toBe(1)
    expect(av.achieveRatio(kill50, { level: 1, stats: emptyStats(), visited: [] })).toBe(0)
  })

  it('returns 0 for malformed input / bad progress', () => {
    expect(av.achieveRatio(kill50, null as never)).toBe(0)
    expect(av.achieveRatio(kill50, { level: 1, stats: { ...emptyStats(), kills: NaN }, visited: [] })).toBe(0)
    // 结构坏的输入也不能抛：空对象 v 缺 stats，空对象 a 缺 progress
    expect(av.achieveRatio(kill50, {} as never)).toBe(0)
    expect(av.achieveRatio({} as never, { level: 1, stats: emptyStats(), visited: [] })).toBe(0)
  })
})
