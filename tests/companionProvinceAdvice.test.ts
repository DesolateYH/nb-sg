import { describe, it, expect } from 'vitest'
import { provinceAdvice } from '../shared/companion/provinceAdvice'
import { formatWorldCoord } from '../shared/world/worldBoundsView'
import { WORLD_CENTER } from '../shared/world/worldBounds'

describe('provinceAdvice', () => {
  it('center is zhongzhou', () => {
    expect(provinceAdvice(WORLD_CENTER.x, WORLD_CENTER.y).name).toBe('中州')
    expect(provinceAdvice(WORLD_CENTER.x, WORLD_CENTER.y).coord).toBe(formatWorldCoord(WORLD_CENTER.x, WORLD_CENTER.y))
  })
  it('bad coords give empty', () => { expect(provinceAdvice(NaN, 0).name).toBe('') })
})
