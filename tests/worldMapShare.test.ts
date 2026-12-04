import { describe, it, expect } from 'vitest'
import { worldBandShareLine } from '../client/ui/worldMapShare'

describe('全屏地图「四带各占多少」一行', () => {
  it('四段，每段是「带名 百分比」，段与段之间用 · 相连', () => {
    const parts = worldBandShareLine().split(' · ')
    expect(parts).toHaveLength(4)
    for (const p of parts) expect(p).toMatch(/^\S+ \d+%$/)
  })

  it('四个百分比相加接近 100（各自取整，误差在两个百分点以内）', () => {
    const total = worldBandShareLine()
      .split(' · ')
      .reduce((sum, p) => sum + Number(p.match(/(\d+)%$/)![1]), 0)
    expect(total).toBeGreaterThanOrEqual(98)
    expect(total).toBeLessThanOrEqual(102)
  })
})
