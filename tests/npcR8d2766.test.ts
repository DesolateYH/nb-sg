import { describe, it, expect } from 'vitest'
import { R8D2766, r8d2766Of, r8d2766Line, r8d2766Level, isR8D2766, r8d2766Ids } from '../shared/social/npcR8d2766'

describe('NPC 自强朗', () => {
  it('每人都有自强朗记录', () => {
    for (const key of Object.keys(R8D2766)) {
      const v = r8d2766Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2766Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2766)[0]
    const v = r8d2766Of(key)!
    v.text = '污染'
    expect(r8d2766Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2766Of(bad)).toBeNull()
      expect(r8d2766Line(bad)).toBe('')
      expect(r8d2766Level(bad)).toBe(0)
      expect(isR8D2766(bad)).toBe(false)
    }
  })

  it('r8d2766Ids 与表键一致', () => {
    expect(r8d2766Ids()).toEqual(Object.keys(R8D2766))
  })

  it('r8d2766Level / isR8D2766 一致', () => {
    for (const key of Object.keys(R8D2766)) expect(r8d2766Level(key)).toBe(r8d2766Of(key)!.level)
    const hit = Object.keys(R8D2766).find((k) => r8d2766Level(k) >= 1)!
    expect(isR8D2766(hit)).toBe(true)
    expect(isR8D2766('nope')).toBe(false)
  })

  it('r8d2766Line 含文字', () => {
    const key = Object.keys(R8D2766)[0]
    expect(r8d2766Line(key)).toContain(r8d2766Of(key)!.text)
  })
})
