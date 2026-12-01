import { describe, it, expect } from 'vitest'
import { R8D2309, r8d2309Of, r8d2309Line, r8d2309Level, isR8D2309, r8d2309Ids } from '../shared/social/npcR8d2309'

describe('NPC 沉着魂', () => {
  it('每人都有沉着魂记录', () => {
    for (const key of Object.keys(R8D2309)) {
      const v = r8d2309Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2309Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2309)[0]
    const v = r8d2309Of(key)!
    v.text = '污染'
    expect(r8d2309Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2309Of(bad)).toBeNull()
      expect(r8d2309Line(bad)).toBe('')
      expect(r8d2309Level(bad)).toBe(0)
      expect(isR8D2309(bad)).toBe(false)
    }
  })

  it('r8d2309Ids 与表键一致', () => {
    expect(r8d2309Ids()).toEqual(Object.keys(R8D2309))
  })

  it('r8d2309Level / isR8D2309 一致', () => {
    for (const key of Object.keys(R8D2309)) expect(r8d2309Level(key)).toBe(r8d2309Of(key)!.level)
    const hit = Object.keys(R8D2309).find((k) => r8d2309Level(k) >= 4)!
    expect(isR8D2309(hit)).toBe(true)
    expect(isR8D2309('nope')).toBe(false)
  })

  it('r8d2309Line 含文字', () => {
    const key = Object.keys(R8D2309)[0]
    expect(r8d2309Line(key)).toContain(r8d2309Of(key)!.text)
  })
})
