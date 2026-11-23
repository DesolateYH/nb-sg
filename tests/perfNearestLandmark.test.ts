import { describe, it, expect, vi, afterEach } from 'vitest'
import { nearestLandmark, LANDMARKS, landmarkPos } from '../shared/world/landmarks'

afterEach(() => vi.restoreAllMocks())

describe('nearestLandmark 当前最优轴早退', () => {
  it('选出的地标与逐点开方一致', () => {
    let best = LANDMARKS[0]!
    let bd = Math.hypot(1000 - landmarkPos(best).x, 2000 - landmarkPos(best).y)
    for (const l of LANDMARKS.slice(1)) {
      const p = landmarkPos(l)
      const d = Math.hypot(1000 - p.x, 2000 - p.y)
      if (d < bd) { bd = d; best = l }
    }
    expect(nearestLandmark(1000, 2000)).toBe(best)
  })

  it('远处查询可被轴早退跳过大量开方', () => {
    const spy = vi.spyOn(Math, 'hypot')
    nearestLandmark(0, 0)
    expect(spy.mock.calls.length).toBeLessThan(LANDMARKS.length)
  })

  it('maxDist 边界仍严格：刚好在边界上的地标可选中', () => {
    const p = landmarkPos(LANDMARKS[0]!)
    const d = Math.hypot(p.x - 1000, p.y - 2000)
    expect(nearestLandmark(1000, 2000, d)).toBeTruthy()
    expect(nearestLandmark(1000, 2000, 0)).toBeNull()
  })
})
