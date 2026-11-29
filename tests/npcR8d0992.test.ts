import { describe, it, expect } from 'vitest'
import { R8D0992, r8d0992Of, r8d0992Line, r8d0992Level, isR8D0992, r8d0992Ids } from '../shared/social/npcR8d0992'

describe('NPC 担当锋', () => {
  it('每人都有担当锋记录', () => {
    for (const key of Object.keys(R8D0992)) {
      const v = r8d0992Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0992Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0992)[0]
    const v = r8d0992Of(key)!
    v.text = '污染'
    expect(r8d0992Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0992Of(bad)).toBeNull()
      expect(r8d0992Line(bad)).toBe('')
      expect(r8d0992Level(bad)).toBe(0)
      expect(isR8D0992(bad)).toBe(false)
    }
  })

  it('r8d0992Ids 与表键一致', () => {
    expect(r8d0992Ids()).toEqual(Object.keys(R8D0992))
  })

  it('r8d0992Level / isR8D0992 一致', () => {
    for (const key of Object.keys(R8D0992)) expect(r8d0992Level(key)).toBe(r8d0992Of(key)!.level)
    const hit = Object.keys(R8D0992).find((k) => r8d0992Level(k) >= 2)!
    expect(isR8D0992(hit)).toBe(true)
    expect(isR8D0992('nope')).toBe(false)
  })

  it('r8d0992Line 含文字', () => {
    const key = Object.keys(R8D0992)[0]
    expect(r8d0992Line(key)).toContain(r8d0992Of(key)!.text)
  })
})
