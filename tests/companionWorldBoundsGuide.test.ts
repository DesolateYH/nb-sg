import { describe, it, expect } from 'vitest'
import { worldBoundsGuide } from '../shared/companion/worldBoundsGuide'
import { GREATER_W, GREATER_H, WORLD_SCALE } from '../shared/world/worldBounds'

describe('worldBoundsGuide', () => {
  it('nine domains', () => {
    const g = worldBoundsGuide()
    expect(g.width).toBe(GREATER_W)
    expect(g.height).toBe(GREATER_H)
    expect(g.provinces).toBe(WORLD_SCALE * WORLD_SCALE)
  })
})
