import { describe, it, expect } from 'vitest'
import { R8D2956, r8d2956Of, r8d2956Line, r8d2956Level, isR8D2956, r8d2956Ids } from '../shared/social/npcR8d2956'

describe('NPC 仁厚穆', () => {
  it('每人都有仁厚穆记录', () => {
    for (const key of Object.keys(R8D2956)) {
      const v = r8d2956Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2956Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2956)[0]
    const v = r8d2956Of(key)!
    v.text = '污染'
    expect(r8d2956Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2956Of(bad)).toBeNull()
      expect(r8d2956Line(bad)).toBe('')
      expect(r8d2956Level(bad)).toBe(0)
      expect(isR8D2956(bad)).toBe(false)
    }
  })

  it('r8d2956Ids 与表键一致', () => {
    expect(r8d2956Ids()).toEqual(Object.keys(R8D2956))
  })

  it('r8d2956Level / isR8D2956 一致', () => {
    for (const key of Object.keys(R8D2956)) expect(r8d2956Level(key)).toBe(r8d2956Of(key)!.level)
    const hit = Object.keys(R8D2956).find((k) => r8d2956Level(k) >= 1)!
    expect(isR8D2956(hit)).toBe(true)
    expect(isR8D2956('nope')).toBe(false)
  })

  it('r8d2956Line 含文字', () => {
    const key = Object.keys(R8D2956)[0]
    expect(r8d2956Line(key)).toContain(r8d2956Of(key)!.text)
  })
})
