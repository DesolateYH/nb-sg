import { describe, expect, it } from 'vitest'
import { clampCameraCenter, lockFramingOffset, lookAheadOffset } from '../client/render/cameraRig'

const bounds = { x: -200, y: -120, w: 10000, h: 6000 }
const view = { width: 1280, height: 720, zoom: 1 }

describe('cameraRig 变异硬化：守门与边界', () => {
  it('前瞻的最大像素与参考速度为非正或无限时，前瞻为 0', () => {
    expect(lookAheadOffset(100, 0, -5, 300)).toEqual({ x: 0, y: 0 })
    expect(lookAheadOffset(100, 0, Infinity, 300)).toEqual({ x: 0, y: 0 })
    expect(lookAheadOffset(100, 0, 60, -300)).toEqual({ x: 0, y: 0 })
  })

  it('zoom 为 0 或负数时退化为 1，不把半视口算成 Infinity 或负数', () => {
    const ref = clampCameraCenter(-9999, -9999, bounds, view)
    expect(clampCameraCenter(-9999, -9999, bounds, { ...view, zoom: 0 })).toEqual(ref)
    expect(clampCameraCenter(-9999, -9999, bounds, { ...view, zoom: -1 })).toEqual(ref)
  })

  it('半宽为 0 的一轴不给构图偏移', () => {
    expect(lockFramingOffset(50, 0, 0, 100).x).toBe(0)
  })

  it('留白为 0 是合法值，不被换成默认留白', () => {
    // 半宽 100、留白 0：超出 100 的 50 px 平分，各 25
    expect(lockFramingOffset(150, 0, 100, 100, 0).x).toBe(25)
  })

  it('负留白视为非法，退回默认留白（不把它当成放大的舒适区）', () => {
    // 默认留白 80：超出 130 的部分平分，各 65
    expect(lockFramingOffset(150, 0, 100, 100, -5).x).toBe(65)
  })
})
