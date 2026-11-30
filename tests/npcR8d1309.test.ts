import { describe, it, expect } from 'vitest'
import { R8D1309, r8d1309Of, r8d1309Line, r8d1309Level, isR8D1309, r8d1309Ids } from '../shared/social/npcR8d1309'

describe('NPC 沉着念', () => {
  it('每人都有沉着念记录', () => {
    for (const key of Object.keys(R8D1309)) {
      const v = r8d1309Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1309Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1309)[0]
    const v = r8d1309Of(key)!
    v.text = '污染'
    expect(r8d1309Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1309Of(bad)).toBeNull()
      expect(r8d1309Line(bad)).toBe('')
      expect(r8d1309Level(bad)).toBe(0)
      expect(isR8D1309(bad)).toBe(false)
    }
  })

  it('r8d1309Ids 与表键一致', () => {
    expect(r8d1309Ids()).toEqual(Object.keys(R8D1309))
  })

  it('r8d1309Level / isR8D1309 一致', () => {
    for (const key of Object.keys(R8D1309)) expect(r8d1309Level(key)).toBe(r8d1309Of(key)!.level)
    const hit = Object.keys(R8D1309).find((k) => r8d1309Level(k) >= 4)!
    expect(isR8D1309(hit)).toBe(true)
    expect(isR8D1309('nope')).toBe(false)
  })

  it('r8d1309Line 含文字', () => {
    const key = Object.keys(R8D1309)[0]
    expect(r8d1309Line(key)).toContain(r8d1309Of(key)!.text)
  })
})
