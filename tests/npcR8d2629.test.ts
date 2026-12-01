import { describe, it, expect } from 'vitest'
import { R8D2629, r8d2629Of, r8d2629Line, r8d2629Level, isR8D2629, r8d2629Ids } from '../shared/social/npcR8d2629'

describe('NPC 忠厚韧', () => {
  it('每人都有忠厚韧记录', () => {
    for (const key of Object.keys(R8D2629)) {
      const v = r8d2629Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2629Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2629)[0]
    const v = r8d2629Of(key)!
    v.text = '污染'
    expect(r8d2629Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2629Of(bad)).toBeNull()
      expect(r8d2629Line(bad)).toBe('')
      expect(r8d2629Level(bad)).toBe(0)
      expect(isR8D2629(bad)).toBe(false)
    }
  })

  it('r8d2629Ids 与表键一致', () => {
    expect(r8d2629Ids()).toEqual(Object.keys(R8D2629))
  })

  it('r8d2629Level / isR8D2629 一致', () => {
    for (const key of Object.keys(R8D2629)) expect(r8d2629Level(key)).toBe(r8d2629Of(key)!.level)
    const hit = Object.keys(R8D2629).find((k) => r8d2629Level(k) >= 4)!
    expect(isR8D2629(hit)).toBe(true)
    expect(isR8D2629('nope')).toBe(false)
  })

  it('r8d2629Line 含文字', () => {
    const key = Object.keys(R8D2629)[0]
    expect(r8d2629Line(key)).toContain(r8d2629Of(key)!.text)
  })
})
