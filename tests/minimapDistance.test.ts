import { describe, expect, it } from 'vitest'
import { minimapBearingText, minimapDistanceText, minimapSteps } from '../client/ui/minimapDistance'
import { bearingLabel } from '../client/ui/navHints'
import { MAP_W } from '../shared/constants'

describe('minimapSteps — 小地图上两点之间的像素距离换算成世界步数', () => {
  it('横跨整张小地图等于全图宽', () => {
    expect(minimapSteps(168, 0, 168)).toBeCloseTo(MAP_W)
  })

  it('斜向按勾股合成后换算', () => {
    expect(minimapSteps(3, 4, 168)).toBeCloseTo((5 / 168) * MAP_W)
  })

  it('两点重合为 0；坏输入返回 null（与 0 距离区分开）', () => {
    expect(minimapSteps(0, 0, 168)).toBe(0)
    expect(minimapSteps(NaN, 0, 168)).toBeNull()
    expect(minimapSteps(10, 0, 0)).toBeNull()
  })
})

describe('minimapDistanceText — 「约 571 步」', () => {
  it('按取整后的步数写出', () => {
    expect(minimapDistanceText(10, 0, 168)).toBe(`约 ${Math.round((10 / 168) * MAP_W)} 步`)
  })

  it('坏输入返回空串', () => {
    expect(minimapDistanceText(NaN, 0, 168)).toBe('')
  })
})

describe('minimapBearingText — 方位加距离，如「东 · 约 571 步」', () => {
  it('方位按世界向量算，距离与 minimapDistanceText 同口径', () => {
    const wx = (10 * MAP_W) / 168
    expect(minimapBearingText(10, 0, 168)).toBe(`${bearingLabel(wx, 0)} · 约 ${Math.round(wx)} 步`)
  })

  it('同一位置（零向量）或坏输入返回空串', () => {
    expect(minimapBearingText(0, 0, 168)).toBe('')
    expect(minimapBearingText(NaN, 0, 168)).toBe('')
  })
})
