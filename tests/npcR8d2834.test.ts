import { describe, it, expect } from 'vitest'
import { R8D2834, r8d2834Of, r8d2834Line, r8d2834Level, isR8D2834, r8d2834Ids } from '../shared/social/npcR8d2834'

describe('NPC 乐观肃', () => {
  it('每人都有乐观肃记录', () => {
    for (const key of Object.keys(R8D2834)) {
      const v = r8d2834Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2834Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2834)[0]
    const v = r8d2834Of(key)!
    v.text = '污染'
    expect(r8d2834Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2834Of(bad)).toBeNull()
      expect(r8d2834Line(bad)).toBe('')
      expect(r8d2834Level(bad)).toBe(0)
      expect(isR8D2834(bad)).toBe(false)
    }
  })

  it('r8d2834Ids 与表键一致', () => {
    expect(r8d2834Ids()).toEqual(Object.keys(R8D2834))
  })

  it('r8d2834Level / isR8D2834 一致', () => {
    for (const key of Object.keys(R8D2834)) expect(r8d2834Level(key)).toBe(r8d2834Of(key)!.level)
    const hit = Object.keys(R8D2834).find((k) => r8d2834Level(k) >= 4)!
    expect(isR8D2834(hit)).toBe(true)
    expect(isR8D2834('nope')).toBe(false)
  })

  it('r8d2834Line 含文字', () => {
    const key = Object.keys(R8D2834)[0]
    expect(r8d2834Line(key)).toContain(r8d2834Of(key)!.text)
  })
})
