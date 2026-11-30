import { describe, it, expect } from 'vitest'
import { R8D2089, r8d2089Of, r8d2089Line, r8d2089Level, isR8D2089, r8d2089Ids } from '../shared/social/npcR8d2089'

describe('NPC 守信风', () => {
  it('每人都有守信风记录', () => {
    for (const key of Object.keys(R8D2089)) {
      const v = r8d2089Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2089Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2089)[0]
    const v = r8d2089Of(key)!
    v.text = '污染'
    expect(r8d2089Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2089Of(bad)).toBeNull()
      expect(r8d2089Line(bad)).toBe('')
      expect(r8d2089Level(bad)).toBe(0)
      expect(isR8D2089(bad)).toBe(false)
    }
  })

  it('r8d2089Ids 与表键一致', () => {
    expect(r8d2089Ids()).toEqual(Object.keys(R8D2089))
  })

  it('r8d2089Level / isR8D2089 一致', () => {
    for (const key of Object.keys(R8D2089)) expect(r8d2089Level(key)).toBe(r8d2089Of(key)!.level)
    const hit = Object.keys(R8D2089).find((k) => r8d2089Level(k) >= 4)!
    expect(isR8D2089(hit)).toBe(true)
    expect(isR8D2089('nope')).toBe(false)
  })

  it('r8d2089Line 含文字', () => {
    const key = Object.keys(R8D2089)[0]
    expect(r8d2089Line(key)).toContain(r8d2089Of(key)!.text)
  })
})
