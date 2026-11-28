import { describe, it, expect } from 'vitest'
import { R8D0309, r8d0309Of, r8d0309Line, r8d0309Level, isR8D0309, r8d0309Ids } from '../shared/social/npcR8d0309'

describe('NPC 沉着心', () => {
  it('每人都有沉着心记录', () => {
    for (const key of Object.keys(R8D0309)) {
      const v = r8d0309Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0309Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0309)[0]
    const v = r8d0309Of(key)!
    v.text = '污染'
    expect(r8d0309Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0309Of(bad)).toBeNull()
      expect(r8d0309Line(bad)).toBe('')
      expect(r8d0309Level(bad)).toBe(0)
      expect(isR8D0309(bad)).toBe(false)
    }
  })

  it('r8d0309Ids 与表键一致', () => {
    expect(r8d0309Ids()).toEqual(Object.keys(R8D0309))
  })

  it('r8d0309Level / isR8D0309 一致', () => {
    for (const key of Object.keys(R8D0309)) expect(r8d0309Level(key)).toBe(r8d0309Of(key)!.level)
    const hit = Object.keys(R8D0309).find((k) => r8d0309Level(k) >= 4)!
    expect(isR8D0309(hit)).toBe(true)
    expect(isR8D0309('nope')).toBe(false)
  })

  it('r8d0309Line 含文字', () => {
    const key = Object.keys(R8D0309)[0]
    expect(r8d0309Line(key)).toContain(r8d0309Of(key)!.text)
  })
})
