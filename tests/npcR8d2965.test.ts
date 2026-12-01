import { describe, it, expect } from 'vitest'
import { R8D2965, r8d2965Of, r8d2965Line, r8d2965Level, isR8D2965, r8d2965Ids } from '../shared/social/npcR8d2965'

describe('NPC 自信穆', () => {
  it('每人都有自信穆记录', () => {
    for (const key of Object.keys(R8D2965)) {
      const v = r8d2965Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2965Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2965)[0]
    const v = r8d2965Of(key)!
    v.text = '污染'
    expect(r8d2965Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2965Of(bad)).toBeNull()
      expect(r8d2965Line(bad)).toBe('')
      expect(r8d2965Level(bad)).toBe(0)
      expect(isR8D2965(bad)).toBe(false)
    }
  })

  it('r8d2965Ids 与表键一致', () => {
    expect(r8d2965Ids()).toEqual(Object.keys(R8D2965))
  })

  it('r8d2965Level / isR8D2965 一致', () => {
    for (const key of Object.keys(R8D2965)) expect(r8d2965Level(key)).toBe(r8d2965Of(key)!.level)
    const hit = Object.keys(R8D2965).find((k) => r8d2965Level(k) >= 5)!
    expect(isR8D2965(hit)).toBe(true)
    expect(isR8D2965('nope')).toBe(false)
  })

  it('r8d2965Line 含文字', () => {
    const key = Object.keys(R8D2965)[0]
    expect(r8d2965Line(key)).toContain(r8d2965Of(key)!.text)
  })
})
