import { describe, it, expect } from 'vitest'
import { R8D2967, r8d2967Of, r8d2967Line, r8d2967Level, isR8D2967, r8d2967Ids } from '../shared/social/npcR8d2967'

describe('NPC 自立穆', () => {
  it('每人都有自立穆记录', () => {
    for (const key of Object.keys(R8D2967)) {
      const v = r8d2967Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2967Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2967)[0]
    const v = r8d2967Of(key)!
    v.text = '污染'
    expect(r8d2967Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2967Of(bad)).toBeNull()
      expect(r8d2967Line(bad)).toBe('')
      expect(r8d2967Level(bad)).toBe(0)
      expect(isR8D2967(bad)).toBe(false)
    }
  })

  it('r8d2967Ids 与表键一致', () => {
    expect(r8d2967Ids()).toEqual(Object.keys(R8D2967))
  })

  it('r8d2967Level / isR8D2967 一致', () => {
    for (const key of Object.keys(R8D2967)) expect(r8d2967Level(key)).toBe(r8d2967Of(key)!.level)
    const hit = Object.keys(R8D2967).find((k) => r8d2967Level(k) >= 2)!
    expect(isR8D2967(hit)).toBe(true)
    expect(isR8D2967('nope')).toBe(false)
  })

  it('r8d2967Line 含文字', () => {
    const key = Object.keys(R8D2967)[0]
    expect(r8d2967Line(key)).toContain(r8d2967Of(key)!.text)
  })
})
