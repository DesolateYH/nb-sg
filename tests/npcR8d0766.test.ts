import { describe, it, expect } from 'vitest'
import { R8D0766, r8d0766Of, r8d0766Line, r8d0766Level, isR8D0766, r8d0766Ids } from '../shared/social/npcR8d0766'

describe('NPC 自强骨', () => {
  it('每人都有自强骨记录', () => {
    for (const key of Object.keys(R8D0766)) {
      const v = r8d0766Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0766Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0766)[0]
    const v = r8d0766Of(key)!
    v.text = '污染'
    expect(r8d0766Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0766Of(bad)).toBeNull()
      expect(r8d0766Line(bad)).toBe('')
      expect(r8d0766Level(bad)).toBe(0)
      expect(isR8D0766(bad)).toBe(false)
    }
  })

  it('r8d0766Ids 与表键一致', () => {
    expect(r8d0766Ids()).toEqual(Object.keys(R8D0766))
  })

  it('r8d0766Level / isR8D0766 一致', () => {
    for (const key of Object.keys(R8D0766)) expect(r8d0766Level(key)).toBe(r8d0766Of(key)!.level)
    const hit = Object.keys(R8D0766).find((k) => r8d0766Level(k) >= 1)!
    expect(isR8D0766(hit)).toBe(true)
    expect(isR8D0766('nope')).toBe(false)
  })

  it('r8d0766Line 含文字', () => {
    const key = Object.keys(R8D0766)[0]
    expect(r8d0766Line(key)).toContain(r8d0766Of(key)!.text)
  })
})
