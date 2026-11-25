import { describe, it, expect } from 'vitest'
import {
  worldPointOf, safeWorldPoint, safeLocalPoint, clampLocal,
  edgeCategory, safeWorldAt, safeProvinceAt,
} from '../shared/world/boundaryGuards'
import {
  PROVINCE_SIZE, GREATER_W, GREATER_H,
} from '../shared/world/worldBounds'

describe('boundaryGuards 极值与敌对坐标守门', () => {
  it('抛错 getter 的点不把异常带进守门层', () => {
    for (const key of ['x', 'y']) {
      const o: Record<string, unknown> = key === 'x' ? { y: 1 } : { x: 1 }
      Object.defineProperty(o, key, { enumerable: true, get() { throw new Error('bad') } })
      expect(() => worldPointOf(o)).not.toThrow()
      expect(worldPointOf(o)).toBeNull()
    }
  })

  it('安全世界点 / 局部点只接受有限界内坐标，边界本身算合法', () => {
    expect(safeWorldPoint(0, 0)).toEqual({ x: 0, y: 0 })
    expect(safeWorldPoint(GREATER_W, GREATER_H)).toEqual({ x: GREATER_W, y: GREATER_H })
    expect(safeLocalPoint(0, 0)).toEqual({ lx: 0, ly: 0 })
    expect(safeLocalPoint(PROVINCE_SIZE, PROVINCE_SIZE)).toEqual({
      lx: PROVINCE_SIZE, ly: PROVINCE_SIZE,
    })
    for (const bad of [NaN, Infinity, -Infinity, -1, GREATER_W + 1, 1e308]) {
      expect(safeWorldPoint(bad, 0)).toBeNull()
      expect(safeWorldPoint(0, bad)).toBeNull()
      expect(safeLocalPoint(bad, 0)).toBeNull()
      expect(safeLocalPoint(0, bad)).toBeNull()
    }
    expect(safeWorldPoint(1.5, 2.5)).toEqual({ x: 1.5, y: 2.5 })
  })

  it('极大有限坐标夹取后仍有限，四态分类不被溢出绕过', () => {
    expect(clampLocal(1e308, -1e308)).toEqual({ lx: PROVINCE_SIZE, ly: 0 })
    expect(edgeCategory(1e308, 1e308)).toBe('outside')
    expect(edgeCategory(-1e308, 0)).toBe('outside')
    expect(edgeCategory(GREATER_W, GREATER_H)).toBe('edge')
    expect(safeWorldAt('zhongzhou', 1e308, 0)).toBeNull()
    expect(safeProvinceAt(1e308, 0)).toBeNull()
  })

  it('安全点返回副本，取值结果确定', () => {
    const p = safeWorldPoint(1, 2)!
    ;(p as any).x = 999
    expect(safeWorldPoint(1, 2)).toEqual({ x: 1, y: 2 })
    const l = safeLocalPoint(3, 4)!
    ;(l as any).lx = 999
    expect(safeLocalPoint(3, 4)).toEqual({ lx: 3, ly: 4 })
    expect(edgeCategory(4800, 4800)).toBe(edgeCategory(4800, 4800))
  })
})
