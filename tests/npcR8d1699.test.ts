import { describe, it, expect } from 'vitest'
import { R8D1699, r8d1699Of, r8d1699Line, r8d1699Level, isR8D1699, r8d1699Ids } from '../shared/social/npcR8d1699'

describe('NPC 机智识', () => {
  it('每人都有机智识记录', () => {
    for (const key of Object.keys(R8D1699)) {
      const v = r8d1699Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1699Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1699)[0]
    const v = r8d1699Of(key)!
    v.text = '污染'
    expect(r8d1699Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1699Of(bad)).toBeNull()
      expect(r8d1699Line(bad)).toBe('')
      expect(r8d1699Level(bad)).toBe(0)
      expect(isR8D1699(bad)).toBe(false)
    }
  })

  it('r8d1699Ids 与表键一致', () => {
    expect(r8d1699Ids()).toEqual(Object.keys(R8D1699))
  })

  it('r8d1699Level / isR8D1699 一致', () => {
    for (const key of Object.keys(R8D1699)) expect(r8d1699Level(key)).toBe(r8d1699Of(key)!.level)
    const hit = Object.keys(R8D1699).find((k) => r8d1699Level(k) >= 4)!
    expect(isR8D1699(hit)).toBe(true)
    expect(isR8D1699('nope')).toBe(false)
  })

  it('r8d1699Line 含文字', () => {
    const key = Object.keys(R8D1699)[0]
    expect(r8d1699Line(key)).toContain(r8d1699Of(key)!.text)
  })
})
