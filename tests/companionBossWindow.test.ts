import { describe, it, expect } from 'vitest'
import { bossWindow } from '../shared/companion/bossWindow'
import { worldBossAt } from '../shared/worldBoss'

describe('bossWindow', () => {
  it('active at tick zero with remaining time', () => {
    const w = bossWindow(0)
    expect(w.active).toBe(true)
    expect(w.id).toBe(worldBossAt(0)!.id)
    expect(w.remainS).toBeGreaterThan(0)
  })
  it('bad tick gives inactive', () => {
    expect(bossWindow(NaN).active).toBe(false)
    expect(bossWindow(-1).active).toBe(false)
  })
})
