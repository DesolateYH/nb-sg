import { describe, it, expect } from 'vitest'
import { R8D0834, r8d0834Of, r8d0834Line, r8d0834Level, isR8D0834, r8d0834Ids } from '../shared/social/npcR8d0834'

describe('NPC 乐观胆', () => {
  it('每人都有乐观胆记录', () => {
    for (const key of Object.keys(R8D0834)) {
      const v = r8d0834Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0834Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0834)[0]
    const v = r8d0834Of(key)!
    v.text = '污染'
    expect(r8d0834Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0834Of(bad)).toBeNull()
      expect(r8d0834Line(bad)).toBe('')
      expect(r8d0834Level(bad)).toBe(0)
      expect(isR8D0834(bad)).toBe(false)
    }
  })

  it('r8d0834Ids 与表键一致', () => {
    expect(r8d0834Ids()).toEqual(Object.keys(R8D0834))
  })

  it('r8d0834Level / isR8D0834 一致', () => {
    for (const key of Object.keys(R8D0834)) expect(r8d0834Level(key)).toBe(r8d0834Of(key)!.level)
    const hit = Object.keys(R8D0834).find((k) => r8d0834Level(k) >= 4)!
    expect(isR8D0834(hit)).toBe(true)
    expect(isR8D0834('nope')).toBe(false)
  })

  it('r8d0834Line 含文字', () => {
    const key = Object.keys(R8D0834)[0]
    expect(r8d0834Line(key)).toContain(r8d0834Of(key)!.text)
  })
})
