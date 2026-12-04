import { describe, it, expect } from 'vitest'
import { worldRulerLayout } from '../client/ui/worldMapRuler'
import { worldMapLayout } from '../client/ui/worldMap'

describe('全屏地图比例尺的组装', () => {
  it('比例尺画在地图左下角内侧，长度不超过地图边长的五分之一', () => {
    const l = worldMapLayout(1280, 720)
    const r = worldRulerLayout(l)
    expect(r).not.toBeNull()
    expect(r!.px).toBeGreaterThan(0)
    expect(r!.px).toBeLessThanOrEqual(l.size * 0.2 + 1e-9)
    expect(r!.x).toBeGreaterThanOrEqual(l.x)
    expect(r!.y).toBeLessThanOrEqual(l.y + l.size)
    expect(r!.y).toBeGreaterThan(l.y + l.size / 2)
  })

  it('标签是整步数加「步」', () => {
    const l = worldMapLayout(1280, 720)
    const r = worldRulerLayout(l)!
    expect(r.label).toMatch(/^\d+ 步$/)
  })

  it('坏地图尺寸（零、负、非有限）返回 null，不画', () => {
    const base = worldMapLayout(1280, 720)
    expect(worldRulerLayout({ ...base, size: 0 })).toBeNull()
    expect(worldRulerLayout({ ...base, size: -5 })).toBeNull()
    expect(worldRulerLayout({ ...base, size: NaN })).toBeNull()
    expect(worldRulerLayout({ ...base, x: Infinity })).toBeNull()
  })
})
