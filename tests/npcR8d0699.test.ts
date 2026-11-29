import { describe, it, expect } from 'vitest'
import { R8D0699, r8d0699Of, r8d0699Line, r8d0699Level, isR8D0699, r8d0699Ids } from '../shared/social/npcR8d0699'

describe('NPC 机智韵', () => {
  it('每人都有机智韵记录', () => {
    for (const key of Object.keys(R8D0699)) {
      const v = r8d0699Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0699Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0699)[0]
    const v = r8d0699Of(key)!
    v.text = '污染'
    expect(r8d0699Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0699Of(bad)).toBeNull()
      expect(r8d0699Line(bad)).toBe('')
      expect(r8d0699Level(bad)).toBe(0)
      expect(isR8D0699(bad)).toBe(false)
    }
  })

  it('r8d0699Ids 与表键一致', () => {
    expect(r8d0699Ids()).toEqual(Object.keys(R8D0699))
  })

  it('r8d0699Level / isR8D0699 一致', () => {
    for (const key of Object.keys(R8D0699)) expect(r8d0699Level(key)).toBe(r8d0699Of(key)!.level)
    const hit = Object.keys(R8D0699).find((k) => r8d0699Level(k) >= 4)!
    expect(isR8D0699(hit)).toBe(true)
    expect(isR8D0699('nope')).toBe(false)
  })

  it('r8d0699Line 含文字', () => {
    const key = Object.keys(R8D0699)[0]
    expect(r8d0699Line(key)).toContain(r8d0699Of(key)!.text)
  })
})
