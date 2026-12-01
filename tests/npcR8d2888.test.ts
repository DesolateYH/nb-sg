import { describe, it, expect } from 'vitest'
import { R8D2888, r8d2888Of, r8d2888Line, r8d2888Level, isR8D2888, r8d2888Ids } from '../shared/social/npcR8d2888'

describe('NPC 清白肃', () => {
  it('每人都有清白肃记录', () => {
    for (const key of Object.keys(R8D2888)) {
      const v = r8d2888Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2888Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2888)[0]
    const v = r8d2888Of(key)!
    v.text = '污染'
    expect(r8d2888Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2888Of(bad)).toBeNull()
      expect(r8d2888Line(bad)).toBe('')
      expect(r8d2888Level(bad)).toBe(0)
      expect(isR8D2888(bad)).toBe(false)
    }
  })

  it('r8d2888Ids 与表键一致', () => {
    expect(r8d2888Ids()).toEqual(Object.keys(R8D2888))
  })

  it('r8d2888Level / isR8D2888 一致', () => {
    for (const key of Object.keys(R8D2888)) expect(r8d2888Level(key)).toBe(r8d2888Of(key)!.level)
    const hit = Object.keys(R8D2888).find((k) => r8d2888Level(k) >= 3)!
    expect(isR8D2888(hit)).toBe(true)
    expect(isR8D2888('nope')).toBe(false)
  })

  it('r8d2888Line 含文字', () => {
    const key = Object.keys(R8D2888)[0]
    expect(r8d2888Line(key)).toContain(r8d2888Of(key)!.text)
  })
})
