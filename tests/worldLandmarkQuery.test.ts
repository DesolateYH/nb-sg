import { describe, it, expect } from 'vitest'
import { landmarksInBand, nearestLandmark } from '../shared/world/landmarks'
import { LANDMARKS, landmarkPos } from '../shared/world/landmarks'

describe('landmarksInBand 按带筛地标', () => {
  it('四带各两处，合计八处', () => {
    for (const band of ['bamboo', 'creek', 'ruins', 'scree'] as const) {
      expect(landmarksInBand(band)).toHaveLength(2)
    }
    const all = (['bamboo', 'creek', 'ruins', 'scree'] as const)
      .flatMap((b) => landmarksInBand(b))
    expect(all).toHaveLength(LANDMARKS.length)
  })

  it('未知带返回空数组', () => {
    expect(landmarksInBand('nope' as never)).toEqual([])
  })
})

describe('nearestLandmark 就近地标', () => {
  it('站在地标坐标上找到它自己', () => {
    for (const l of LANDMARKS) {
      const p = landmarkPos(l)
      expect(nearestLandmark(p.x, p.y, 50)?.id).toBe(l.id)
    }
  })

  it('超出 maxDist 返回 null；maxDist 缺省很大时总能找到', () => {
    const p = landmarkPos(LANDMARKS[0])
    expect(nearestLandmark(p.x + 5000, p.y, 10)).toBeNull()
    expect(nearestLandmark(p.x + 5000, p.y)).not.toBeNull()
  })

  it('非有限坐标返回 null，负 maxDist 视为 0', () => {
    expect(nearestLandmark(NaN, 10, 100)).toBeNull()
    const p = landmarkPos(LANDMARKS[0])
    expect(nearestLandmark(p.x, p.y, -5)).toBeNull()
  })
})
