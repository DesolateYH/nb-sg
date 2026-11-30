import { describe, it, expect } from 'vitest'
import { R8D1048, r8d1048Of, r8d1048Line, r8d1048Level, isR8D1048, r8d1048Ids } from '../shared/social/npcR8d1048'

describe('NPC 老练志', () => {
  it('每人都有老练志记录', () => {
    for (const key of Object.keys(R8D1048)) {
      const v = r8d1048Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1048Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1048)[0]
    const v = r8d1048Of(key)!
    v.text = '污染'
    expect(r8d1048Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1048Of(bad)).toBeNull()
      expect(r8d1048Line(bad)).toBe('')
      expect(r8d1048Level(bad)).toBe(0)
      expect(isR8D1048(bad)).toBe(false)
    }
  })

  it('r8d1048Ids 与表键一致', () => {
    expect(r8d1048Ids()).toEqual(Object.keys(R8D1048))
  })

  it('r8d1048Level / isR8D1048 一致', () => {
    for (const key of Object.keys(R8D1048)) expect(r8d1048Level(key)).toBe(r8d1048Of(key)!.level)
    const hit = Object.keys(R8D1048).find((k) => r8d1048Level(k) >= 3)!
    expect(isR8D1048(hit)).toBe(true)
    expect(isR8D1048('nope')).toBe(false)
  })

  it('r8d1048Line 含文字', () => {
    const key = Object.keys(R8D1048)[0]
    expect(r8d1048Line(key)).toContain(r8d1048Of(key)!.text)
  })
})
