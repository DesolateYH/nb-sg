import { describe, it, expect } from 'vitest'
import { R8D2085, r8d2085Of, r8d2085Line, r8d2085Level, isR8D2085, r8d2085Ids } from '../shared/social/npcR8d2085'

describe('NPC 节俭风', () => {
  it('每人都有节俭风记录', () => {
    for (const key of Object.keys(R8D2085)) {
      const v = r8d2085Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2085Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2085)[0]
    const v = r8d2085Of(key)!
    v.text = '污染'
    expect(r8d2085Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2085Of(bad)).toBeNull()
      expect(r8d2085Line(bad)).toBe('')
      expect(r8d2085Level(bad)).toBe(0)
      expect(isR8D2085(bad)).toBe(false)
    }
  })

  it('r8d2085Ids 与表键一致', () => {
    expect(r8d2085Ids()).toEqual(Object.keys(R8D2085))
  })

  it('r8d2085Level / isR8D2085 一致', () => {
    for (const key of Object.keys(R8D2085)) expect(r8d2085Level(key)).toBe(r8d2085Of(key)!.level)
    const hit = Object.keys(R8D2085).find((k) => r8d2085Level(k) >= 5)!
    expect(isR8D2085(hit)).toBe(true)
    expect(isR8D2085('nope')).toBe(false)
  })

  it('r8d2085Line 含文字', () => {
    const key = Object.keys(R8D2085)[0]
    expect(r8d2085Line(key)).toContain(r8d2085Of(key)!.text)
  })
})
