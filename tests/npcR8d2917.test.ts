import { describe, it, expect } from 'vitest'
import { R8D2917, r8d2917Of, r8d2917Line, r8d2917Level, isR8D2917, r8d2917Ids } from '../shared/social/npcR8d2917'

describe('NPC 执着穆', () => {
  it('每人都有执着穆记录', () => {
    for (const key of Object.keys(R8D2917)) {
      const v = r8d2917Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2917Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2917)[0]
    const v = r8d2917Of(key)!
    v.text = '污染'
    expect(r8d2917Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2917Of(bad)).toBeNull()
      expect(r8d2917Line(bad)).toBe('')
      expect(r8d2917Level(bad)).toBe(0)
      expect(isR8D2917(bad)).toBe(false)
    }
  })

  it('r8d2917Ids 与表键一致', () => {
    expect(r8d2917Ids()).toEqual(Object.keys(R8D2917))
  })

  it('r8d2917Level / isR8D2917 一致', () => {
    for (const key of Object.keys(R8D2917)) expect(r8d2917Level(key)).toBe(r8d2917Of(key)!.level)
    const hit = Object.keys(R8D2917).find((k) => r8d2917Level(k) >= 2)!
    expect(isR8D2917(hit)).toBe(true)
    expect(isR8D2917('nope')).toBe(false)
  })

  it('r8d2917Line 含文字', () => {
    const key = Object.keys(R8D2917)[0]
    expect(r8d2917Line(key)).toContain(r8d2917Of(key)!.text)
  })
})
