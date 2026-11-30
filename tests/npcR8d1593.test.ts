import { describe, it, expect } from 'vitest'
import { R8D1593, r8d1593Of, r8d1593Line, r8d1593Level, isR8D1593, r8d1593Ids } from '../shared/social/npcR8d1593'

describe('NPC 无私见', () => {
  it('每人都有无私见记录', () => {
    for (const key of Object.keys(R8D1593)) {
      const v = r8d1593Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1593Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1593)[0]
    const v = r8d1593Of(key)!
    v.text = '污染'
    expect(r8d1593Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1593Of(bad)).toBeNull()
      expect(r8d1593Line(bad)).toBe('')
      expect(r8d1593Level(bad)).toBe(0)
      expect(isR8D1593(bad)).toBe(false)
    }
  })

  it('r8d1593Ids 与表键一致', () => {
    expect(r8d1593Ids()).toEqual(Object.keys(R8D1593))
  })

  it('r8d1593Level / isR8D1593 一致', () => {
    for (const key of Object.keys(R8D1593)) expect(r8d1593Level(key)).toBe(r8d1593Of(key)!.level)
    const hit = Object.keys(R8D1593).find((k) => r8d1593Level(k) >= 3)!
    expect(isR8D1593(hit)).toBe(true)
    expect(isR8D1593('nope')).toBe(false)
  })

  it('r8d1593Line 含文字', () => {
    const key = Object.keys(R8D1593)[0]
    expect(r8d1593Line(key)).toContain(r8d1593Of(key)!.text)
  })
})
