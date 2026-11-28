import { describe, it, expect } from 'vitest'
import { R8D0085, r8d0085Of, r8d0085Line, r8d0085Level, isR8D0085, r8d0085Ids } from '../shared/social/npcR8d0085'

describe('NPC 节俭度', () => {
  it('每人都有节俭度记录', () => {
    for (const key of Object.keys(R8D0085)) {
      const v = r8d0085Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0085Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0085)[0]
    const v = r8d0085Of(key)!
    v.text = '污染'
    expect(r8d0085Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0085Of(bad)).toBeNull()
      expect(r8d0085Line(bad)).toBe('')
      expect(r8d0085Level(bad)).toBe(0)
      expect(isR8D0085(bad)).toBe(false)
    }
  })

  it('r8d0085Ids 与表键一致', () => {
    expect(r8d0085Ids()).toEqual(Object.keys(R8D0085))
  })

  it('r8d0085Level / isR8D0085 一致', () => {
    for (const key of Object.keys(R8D0085)) expect(r8d0085Level(key)).toBe(r8d0085Of(key)!.level)
    const hit = Object.keys(R8D0085).find((k) => r8d0085Level(k) >= 5)!
    expect(isR8D0085(hit)).toBe(true)
    expect(isR8D0085('nope')).toBe(false)
  })

  it('r8d0085Line 含文字', () => {
    const key = Object.keys(R8D0085)[0]
    expect(r8d0085Line(key)).toContain(r8d0085Of(key)!.text)
  })
})
