import { describe, it, expect } from 'vitest'
import { worldToMini } from '../client/render/minimap'
import { MAP_H, MAP_W } from '../shared/constants'

describe('minimap blip scale', () => {
  it('worldToMini 将 (0,0) 映到 (0,0)', () => {
    const p = worldToMini(0, 0, 9600)
    expect(p.x).toBe(0)
    expect(p.y).toBe(0)
  })

  it('worldToMini 将 (MAP_W,MAP_H) 映到 (size,size) at 9600', () => {
    const size = 9600
    const p = worldToMini(MAP_W, MAP_H, size)
    expect(p.x).toBe(size)
    expect(p.y).toBe(size)
  })

  it('MAP_W/MAP_H 为 9600（大地图）', () => {
    expect(MAP_W).toBe(9600)
    expect(MAP_H).toBe(9600)
  })
})
