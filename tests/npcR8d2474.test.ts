import { describe, it, expect } from 'vitest'
import { R8D2474, r8d2474Of, r8d2474Line, r8d2474Level, isR8D2474, r8d2474Ids } from '../shared/social/npcR8d2474'

describe('NPC 粗犷魄', () => {
  it('每人都有粗犷魄记录', () => {
    for (const key of Object.keys(R8D2474)) {
      const v = r8d2474Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2474Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2474)[0]
    const v = r8d2474Of(key)!
    v.text = '污染'
    expect(r8d2474Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2474Of(bad)).toBeNull()
      expect(r8d2474Line(bad)).toBe('')
      expect(r8d2474Level(bad)).toBe(0)
      expect(isR8D2474(bad)).toBe(false)
    }
  })

  it('r8d2474Ids 与表键一致', () => {
    expect(r8d2474Ids()).toEqual(Object.keys(R8D2474))
  })

  it('r8d2474Level / isR8D2474 一致', () => {
    for (const key of Object.keys(R8D2474)) expect(r8d2474Level(key)).toBe(r8d2474Of(key)!.level)
    const hit = Object.keys(R8D2474).find((k) => r8d2474Level(k) >= 4)!
    expect(isR8D2474(hit)).toBe(true)
    expect(isR8D2474('nope')).toBe(false)
  })

  it('r8d2474Line 含文字', () => {
    const key = Object.keys(R8D2474)[0]
    expect(r8d2474Line(key)).toContain(r8d2474Of(key)!.text)
  })
})
