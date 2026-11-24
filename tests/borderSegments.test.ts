import { describe, it, expect } from 'vitest'
import {
  WORLD_SCALE, GREATER_W, GREATER_H, PROVINCE_SIZE, GRID, WORLD_CENTER,
  provinceKey, provinceIndexAt, borderSegments, segmentById,
} from '../shared/world/borderSegments'

describe('borderSegments — 大世界域边界几何', () => {
  it('大世界是旧图的 3 倍、九域 3×3 格栅、中心在正中央', () => {
    expect(WORLD_SCALE).toBe(3)
    expect(GREATER_W).toBe(28800)
    expect(GREATER_H).toBe(28800)
    expect(PROVINCE_SIZE).toBe(9600)
    expect(GRID).toBe(3)
    expect(WORLD_CENTER).toEqual({ x: 14400, y: 14400 })
  })

  it('全域内一点落在正确的域格栅（col,row）', () => {
    expect(provinceIndexAt(14400, 14400)).toEqual({ col: 1, row: 1 })
    expect(provinceIndexAt(0, 0)).toEqual({ col: 0, row: 0 })
    expect(provinceIndexAt(28799, 28799)).toEqual({ col: 2, row: 2 })
    expect(provinceKey({ col: 1, row: 1 })).toBe('r1c1')
  })

  it('3×3 九域内恰有 12 条内部边界线段，每条带一个关隘锚点', () => {
    const segs = borderSegments()
    expect(segs).toHaveLength(12)
    for (const s of segs) {
      expect(s.gate.x).toBeTypeOf('number')
      expect(s.gate.y).toBeTypeOf('number')
      expect(s.id).toBeTruthy()
      expect(segmentById(s.id)).toBe(s)
    }
  })
})
