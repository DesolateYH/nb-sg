import { describe, it, expect } from 'vitest'
import { R8D0884, r8d0884Of, r8d0884Line, r8d0884Level, isR8D0884, r8d0884Ids } from '../shared/social/npcR8d0884'

describe('NPC 朴素胆', () => {
  it('每人都有朴素胆记录', () => {
    for (const key of Object.keys(R8D0884)) {
      const v = r8d0884Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0884Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0884)[0]
    const v = r8d0884Of(key)!
    v.text = '污染'
    expect(r8d0884Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0884Of(bad)).toBeNull()
      expect(r8d0884Line(bad)).toBe('')
      expect(r8d0884Level(bad)).toBe(0)
      expect(isR8D0884(bad)).toBe(false)
    }
  })

  it('r8d0884Ids 与表键一致', () => {
    expect(r8d0884Ids()).toEqual(Object.keys(R8D0884))
  })

  it('r8d0884Level / isR8D0884 一致', () => {
    for (const key of Object.keys(R8D0884)) expect(r8d0884Level(key)).toBe(r8d0884Of(key)!.level)
    const hit = Object.keys(R8D0884).find((k) => r8d0884Level(k) >= 4)!
    expect(isR8D0884(hit)).toBe(true)
    expect(isR8D0884('nope')).toBe(false)
  })

  it('r8d0884Line 含文字', () => {
    const key = Object.keys(R8D0884)[0]
    expect(r8d0884Line(key)).toContain(r8d0884Of(key)!.text)
  })
})
