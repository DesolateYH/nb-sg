import { describe, it, expect } from 'vitest'
import { R8D1834, r8d1834Of, r8d1834Line, r8d1834Level, isR8D1834, r8d1834Ids } from '../shared/social/npcR8d1834'

describe('NPC 乐观格', () => {
  it('每人都有乐观格记录', () => {
    for (const key of Object.keys(R8D1834)) {
      const v = r8d1834Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1834Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1834)[0]
    const v = r8d1834Of(key)!
    v.text = '污染'
    expect(r8d1834Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1834Of(bad)).toBeNull()
      expect(r8d1834Line(bad)).toBe('')
      expect(r8d1834Level(bad)).toBe(0)
      expect(isR8D1834(bad)).toBe(false)
    }
  })

  it('r8d1834Ids 与表键一致', () => {
    expect(r8d1834Ids()).toEqual(Object.keys(R8D1834))
  })

  it('r8d1834Level / isR8D1834 一致', () => {
    for (const key of Object.keys(R8D1834)) expect(r8d1834Level(key)).toBe(r8d1834Of(key)!.level)
    const hit = Object.keys(R8D1834).find((k) => r8d1834Level(k) >= 4)!
    expect(isR8D1834(hit)).toBe(true)
    expect(isR8D1834('nope')).toBe(false)
  })

  it('r8d1834Line 含文字', () => {
    const key = Object.keys(R8D1834)[0]
    expect(r8d1834Line(key)).toContain(r8d1834Of(key)!.text)
  })
})
