import { describe, it, expect } from 'vitest'
import { R8D1474, r8d1474Of, r8d1474Line, r8d1474Level, isR8D1474, r8d1474Ids } from '../shared/social/npcR8d1474'

describe('NPC 粗犷思', () => {
  it('每人都有粗犷思记录', () => {
    for (const key of Object.keys(R8D1474)) {
      const v = r8d1474Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1474Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1474)[0]
    const v = r8d1474Of(key)!
    v.text = '污染'
    expect(r8d1474Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1474Of(bad)).toBeNull()
      expect(r8d1474Line(bad)).toBe('')
      expect(r8d1474Level(bad)).toBe(0)
      expect(isR8D1474(bad)).toBe(false)
    }
  })

  it('r8d1474Ids 与表键一致', () => {
    expect(r8d1474Ids()).toEqual(Object.keys(R8D1474))
  })

  it('r8d1474Level / isR8D1474 一致', () => {
    for (const key of Object.keys(R8D1474)) expect(r8d1474Level(key)).toBe(r8d1474Of(key)!.level)
    const hit = Object.keys(R8D1474).find((k) => r8d1474Level(k) >= 4)!
    expect(isR8D1474(hit)).toBe(true)
    expect(isR8D1474('nope')).toBe(false)
  })

  it('r8d1474Line 含文字', () => {
    const key = Object.keys(R8D1474)[0]
    expect(r8d1474Line(key)).toContain(r8d1474Of(key)!.text)
  })
})
