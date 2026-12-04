import { describe, expect, it } from 'vitest'
import { explorationProgress } from '../shared/explorationProgress'
import { ringAt } from '../shared/map'
import { WAYSTATIONS } from '../shared/waystation'

describe('explorationProgress 变异硬化', () => {
  it('已踏勘驿站覆盖的地带数按每座驿站自身所在地带计，不能都按第一座驿站算', () => {
    const zones = new Set(WAYSTATIONS.map((w) => ringAt(w.x, w.y)))
    expect(zones.size).toBeGreaterThan(1)
    expect(explorationProgress(WAYSTATIONS.map((w) => w.id)).zones.got).toBe(zones.size)
  })
})
