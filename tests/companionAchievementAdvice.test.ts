import { describe, it, expect } from 'vitest'
import { achievementAdvice } from '../shared/companion/achievementAdvice'
import { achieveCount } from '../shared/achievement'

describe('achievementAdvice', () => {
  it('matches achievement count', () => {
    const v = { level: 10, stats: { wuli: 1, zhili: 1, tizhi: 1, minjie: 1 }, inventory: [], equipped: {}, visited: [] }
    expect(achievementAdvice(v)).toEqual({ ...achieveCount(v as never), text: expect.any(String) })
  })
  it('bad input gives zero', () => {
    expect(achievementAdvice(null).got).toBe(0)
  })
})
