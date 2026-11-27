import { describe, it, expect } from 'vitest'
import { levelRoadmap, levelRoadmapText } from '../shared/companion/levelRoadmap'
import { expToNextWith } from '../shared/expCurve'

describe('levelRoadmap', () => {
  it('sums exact exp for every level in range', () => {
    const r = levelRoadmap(1, 3, 'linear')
    expect(r.levels).toBe(2)
    expect(r.exp).toBe(expToNextWith(1, 'linear') + expToNextWith(2, 'linear'))
  })
  it('zero range and hostile inputs give zero', () => {
    expect(levelRoadmap(5, 5, 'linear')).toEqual({ levels: 0, exp: 0 })
    expect(levelRoadmap(NaN, 10, 'linear')).toEqual({ levels: 0, exp: 0 })
    expect(levelRoadmap(1, Infinity, 'linear')).toEqual({ levels: 0, exp: 0 })
    expect(levelRoadmap(1, 3, 'constructor')).toEqual({ levels: 2, exp: expToNextWith(1, 'linear') + expToNextWith(2, 'linear') })
  })
  it('caps at level 1000 and renders text', () => {
    const r = levelRoadmap(1, 5000, 'linear')
    expect(r.levels).toBe(999)
    expect(levelRoadmapText(1, 3, 'linear')).toContain('还差 2 级')
  })
})
