import { describe, it, expect } from 'vitest'
import { regionNeighbors } from '../shared/world/regions'

describe('regionNeighbors 相邻带', () => {
  it('最内有内带为 null，最外无外带为 null', () => {
    expect(regionNeighbors('bamboo')).toMatchObject({ inner: null, outer: 'creek' })
    expect(regionNeighbors('scree')).toMatchObject({ inner: 'ruins', outer: null })
  })

  it('中间两带内外都有', () => {
    expect(regionNeighbors('creek')).toMatchObject({ inner: 'bamboo', outer: 'ruins' })
    expect(regionNeighbors('ruins')).toMatchObject({ inner: 'creek', outer: 'scree' })
  })

  it('相邻关系对称：A 的 outer 的 inner 是 A', () => {
    const ids = ['bamboo', 'creek', 'ruins', 'scree'] as const
    for (let i = 0; i < ids.length - 1; i++) {
      const a = regionNeighbors(ids[i])!
      const b = regionNeighbors(a.outer!)!
      expect(b.inner).toBe(ids[i])
    }
  })

  it('未知 id / 原型键 / 非字符串返回 null', () => {
    expect(regionNeighbors('nope')).toBeNull()
    expect(regionNeighbors('toString')).toBeNull()
    expect(regionNeighbors('')).toBeNull()
    expect(regionNeighbors(3 as never)).toBeNull()
  })
})
