import { describe, it, expect } from 'vitest'
import { configGuide } from '../shared/companion/configGuide'
import { TICK_RATE, MAP_W, MAP_H } from '../shared/constants'
import { MAX_SKILL_SLOTS } from '../shared/constants'

describe('configGuide', () => {
  it('reports core constants', () => {
    const c = configGuide()
    expect(c.tickRate).toBe(TICK_RATE)
    expect(c.mapW).toBe(MAP_W)
    expect(c.mapH).toBe(MAP_H)
    expect(c.slots).toBe(MAX_SKILL_SLOTS)
  })
})
