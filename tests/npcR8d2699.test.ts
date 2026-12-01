import { describe, it, expect } from 'vitest'
import { R8D2699, r8d2699Of, r8d2699Line, r8d2699Level, isR8D2699, r8d2699Ids } from '../shared/social/npcR8d2699'

describe('NPC 机智韧', () => {
  it('每人都有机智韧记录', () => {
    for (const key of Object.keys(R8D2699)) {
      const v = r8d2699Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2699Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2699)[0]
    const v = r8d2699Of(key)!
    v.text = '污染'
    expect(r8d2699Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2699Of(bad)).toBeNull()
      expect(r8d2699Line(bad)).toBe('')
      expect(r8d2699Level(bad)).toBe(0)
      expect(isR8D2699(bad)).toBe(false)
    }
  })

  it('r8d2699Ids 与表键一致', () => {
    expect(r8d2699Ids()).toEqual(Object.keys(R8D2699))
  })

  it('r8d2699Level / isR8D2699 一致', () => {
    for (const key of Object.keys(R8D2699)) expect(r8d2699Level(key)).toBe(r8d2699Of(key)!.level)
    const hit = Object.keys(R8D2699).find((k) => r8d2699Level(k) >= 4)!
    expect(isR8D2699(hit)).toBe(true)
    expect(isR8D2699('nope')).toBe(false)
  })

  it('r8d2699Line 含文字', () => {
    const key = Object.keys(R8D2699)[0]
    expect(r8d2699Line(key)).toContain(r8d2699Of(key)!.text)
  })
})
