import { describe, it, expect } from 'vitest'
import { R8D0480, r8d0480Of, r8d0480Line, r8d0480Level, isR8D0480, r8d0480Ids } from '../shared/social/npcR8d0480'

describe('NPC 温柔气', () => {
  it('每人都有温柔气记录', () => {
    for (const key of Object.keys(R8D0480)) {
      const v = r8d0480Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0480Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0480)[0]
    const v = r8d0480Of(key)!
    v.text = '污染'
    expect(r8d0480Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0480Of(bad)).toBeNull()
      expect(r8d0480Line(bad)).toBe('')
      expect(r8d0480Level(bad)).toBe(0)
      expect(isR8D0480(bad)).toBe(false)
    }
  })

  it('r8d0480Ids 与表键一致', () => {
    expect(r8d0480Ids()).toEqual(Object.keys(R8D0480))
  })

  it('r8d0480Level / isR8D0480 一致', () => {
    for (const key of Object.keys(R8D0480)) expect(r8d0480Level(key)).toBe(r8d0480Of(key)!.level)
    const hit = Object.keys(R8D0480).find((k) => r8d0480Level(k) >= 5)!
    expect(isR8D0480(hit)).toBe(true)
    expect(isR8D0480('nope')).toBe(false)
  })

  it('r8d0480Line 含文字', () => {
    const key = Object.keys(R8D0480)[0]
    expect(r8d0480Line(key)).toContain(r8d0480Of(key)!.text)
  })
})
