import { describe, it, expect } from 'vitest'
import { R8D0723, r8d0723Of, r8d0723Line, r8d0723Level, isR8D0723, r8d0723Ids } from '../shared/social/npcR8d0723'

describe('NPC 细致骨', () => {
  it('每人都有细致骨记录', () => {
    for (const key of Object.keys(R8D0723)) {
      const v = r8d0723Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0723Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0723)[0]
    const v = r8d0723Of(key)!
    v.text = '污染'
    expect(r8d0723Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0723Of(bad)).toBeNull()
      expect(r8d0723Line(bad)).toBe('')
      expect(r8d0723Level(bad)).toBe(0)
      expect(isR8D0723(bad)).toBe(false)
    }
  })

  it('r8d0723Ids 与表键一致', () => {
    expect(r8d0723Ids()).toEqual(Object.keys(R8D0723))
  })

  it('r8d0723Level / isR8D0723 一致', () => {
    for (const key of Object.keys(R8D0723)) expect(r8d0723Level(key)).toBe(r8d0723Of(key)!.level)
    const hit = Object.keys(R8D0723).find((k) => r8d0723Level(k) >= 3)!
    expect(isR8D0723(hit)).toBe(true)
    expect(isR8D0723('nope')).toBe(false)
  })

  it('r8d0723Line 含文字', () => {
    const key = Object.keys(R8D0723)[0]
    expect(r8d0723Line(key)).toContain(r8d0723Of(key)!.text)
  })
})
