import { describe, expect, it } from 'vitest'
import { nextBandGap } from '../client/ui/mapScaleBand'
import { CENTER_X, CENTER_Y, RING_INNER } from '../shared/constants'
import { ringAt, ringRadiusAt } from '../shared/map'

describe('nextBandGap — 到外一带边界还有多远', () => {
  it('竹林里往外的下一带是溪谷，距离按同方位的边界半径算', () => {
    const x = CENTER_X + 1000
    const y = CENTER_Y
    expect(ringAt(x, y)).toBe('bamboo')
    const g = nextBandGap(x, y)
    expect(g).not.toBeNull()
    expect(g!.next).toBe('creek')
    expect(g!.dist).toBeCloseTo(ringRadiusAt(RING_INNER, 0) - 1000)
  })

  it('在溪谷里时，往外的下一带是古迹', () => {
    // 溪谷往外的下一带是古迹（ruins）
    const r = ringRadiusAt(RING_INNER, 0) + 50
    const g = nextBandGap(CENTER_X + r, CENTER_Y)
    expect(ringAt(CENTER_X + r, CENTER_Y)).toBe('creek')
    expect(g!.next).toBe('ruins')
  })

  it('最外一带（乱石岗）之外没有下一带，返回 null', () => {
    expect(nextBandGap(0, 0)).toBeNull()
  })

  it('非有限坐标返回 null', () => {
    expect(nextBandGap(NaN, CENTER_Y)).toBeNull()
  })
})
