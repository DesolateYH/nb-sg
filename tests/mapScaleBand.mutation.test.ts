import { describe, expect, it } from 'vitest'
import { CENTER_X, CENTER_Y, RING_INNER } from '../shared/constants'
import { ringAt, ringRadiusAt } from '../shared/map'
import { nextBandGap } from '../client/ui/mapScaleBand'

// 变异硬化：距外一带边界不足 1 步时，距离读数须是真实小数（不能被下限抬到 1）。
describe('mapScaleBand 变异硬化', () => {
  it('离外一带边界只差半步时，距离为 0.5 而不是被抬到 1', () => {
    const R = ringRadiusAt(RING_INNER, 0)
    const x = CENTER_X + (R - 0.5)
    const y = CENTER_Y
    expect(ringAt(x, y)).toBe('bamboo')
    const g = nextBandGap(x, y)
    expect(g).not.toBeNull()
    expect(g!.next).toBe('creek')
    expect(g!.dist).toBeCloseTo(0.5, 6)
  })
})
