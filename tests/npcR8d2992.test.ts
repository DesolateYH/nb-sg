import { describe, it, expect } from 'vitest'
import { R8D2992, r8d2992Of, r8d2992Line, r8d2992Level, isR8D2992, r8d2992Ids } from '../shared/social/npcR8d2992'

describe('NPC 担当穆', () => {
  it('每人都有担当穆记录', () => {
    for (const key of Object.keys(R8D2992)) {
      const v = r8d2992Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2992Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2992)[0]
    const v = r8d2992Of(key)!
    v.text = '污染'
    expect(r8d2992Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2992Of(bad)).toBeNull()
      expect(r8d2992Line(bad)).toBe('')
      expect(r8d2992Level(bad)).toBe(0)
      expect(isR8D2992(bad)).toBe(false)
    }
  })

  it('r8d2992Ids 与表键一致', () => {
    expect(r8d2992Ids()).toEqual(Object.keys(R8D2992))
  })

  it('r8d2992Level / isR8D2992 一致', () => {
    for (const key of Object.keys(R8D2992)) expect(r8d2992Level(key)).toBe(r8d2992Of(key)!.level)
    const hit = Object.keys(R8D2992).find((k) => r8d2992Level(k) >= 2)!
    expect(isR8D2992(hit)).toBe(true)
    expect(isR8D2992('nope')).toBe(false)
  })

  it('r8d2992Line 含文字', () => {
    const key = Object.keys(R8D2992)[0]
    expect(r8d2992Line(key)).toContain(r8d2992Of(key)!.text)
  })
})
