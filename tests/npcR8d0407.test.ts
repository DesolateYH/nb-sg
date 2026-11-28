import { describe, it, expect } from 'vitest'
import { R8D0407, r8d0407Of, r8d0407Line, r8d0407Level, isR8D0407, r8d0407Ids } from '../shared/social/npcR8d0407'

describe('NPC 坚毅气', () => {
  it('每人都有坚毅气记录', () => {
    for (const key of Object.keys(R8D0407)) {
      const v = r8d0407Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0407Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0407)[0]
    const v = r8d0407Of(key)!
    v.text = '污染'
    expect(r8d0407Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0407Of(bad)).toBeNull()
      expect(r8d0407Line(bad)).toBe('')
      expect(r8d0407Level(bad)).toBe(0)
      expect(isR8D0407(bad)).toBe(false)
    }
  })

  it('r8d0407Ids 与表键一致', () => {
    expect(r8d0407Ids()).toEqual(Object.keys(R8D0407))
  })

  it('r8d0407Level / isR8D0407 一致', () => {
    for (const key of Object.keys(R8D0407)) expect(r8d0407Level(key)).toBe(r8d0407Of(key)!.level)
    const hit = Object.keys(R8D0407).find((k) => r8d0407Level(k) >= 2)!
    expect(isR8D0407(hit)).toBe(true)
    expect(isR8D0407('nope')).toBe(false)
  })

  it('r8d0407Line 含文字', () => {
    const key = Object.keys(R8D0407)[0]
    expect(r8d0407Line(key)).toContain(r8d0407Of(key)!.text)
  })
})
