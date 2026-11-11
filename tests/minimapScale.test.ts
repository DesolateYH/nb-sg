import { describe, it, expect } from 'vitest'
import { minimapScale } from '../client/render/minimap'
import { MAP_H, MAP_W, VIEW_H, VIEW_W } from '../shared/constants'

describe('minimapScale', () => {
  it('按公式 min(VIEW)/max(MAP) 缩放，整图能放进视口', () => {
    expect(minimapScale(VIEW_W, VIEW_H, MAP_W, MAP_H)).toBeCloseTo(VIEW_H / MAP_H)
  })
  it('非有限/非正输入不产生 NaN', () => {
    expect(Number.isFinite(minimapScale(0, 0, MAP_W, MAP_H))).toBe(true)
    expect(Number.isFinite(minimapScale(VIEW_W, VIEW_H, 0, 0))).toBe(true)
  })
})
