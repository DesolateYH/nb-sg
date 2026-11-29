import { describe, it, expect } from 'vitest'
import { R8D0917, r8d0917Of, r8d0917Line, r8d0917Level, isR8D0917, r8d0917Ids } from '../shared/social/npcR8d0917'

describe('NPC 执着锋', () => {
  it('每人都有执着锋记录', () => {
    for (const key of Object.keys(R8D0917)) {
      const v = r8d0917Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0917Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0917)[0]
    const v = r8d0917Of(key)!
    v.text = '污染'
    expect(r8d0917Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0917Of(bad)).toBeNull()
      expect(r8d0917Line(bad)).toBe('')
      expect(r8d0917Level(bad)).toBe(0)
      expect(isR8D0917(bad)).toBe(false)
    }
  })

  it('r8d0917Ids 与表键一致', () => {
    expect(r8d0917Ids()).toEqual(Object.keys(R8D0917))
  })

  it('r8d0917Level / isR8D0917 一致', () => {
    for (const key of Object.keys(R8D0917)) expect(r8d0917Level(key)).toBe(r8d0917Of(key)!.level)
    const hit = Object.keys(R8D0917).find((k) => r8d0917Level(k) >= 2)!
    expect(isR8D0917(hit)).toBe(true)
    expect(isR8D0917('nope')).toBe(false)
  })

  it('r8d0917Line 含文字', () => {
    const key = Object.keys(R8D0917)[0]
    expect(r8d0917Line(key)).toContain(r8d0917Of(key)!.text)
  })
})
