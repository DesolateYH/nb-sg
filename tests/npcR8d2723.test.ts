import { describe, it, expect } from 'vitest'
import { R8D2723, r8d2723Of, r8d2723Line, r8d2723Level, isR8D2723, r8d2723Ids } from '../shared/social/npcR8d2723'

describe('NPC 细致朗', () => {
  it('每人都有细致朗记录', () => {
    for (const key of Object.keys(R8D2723)) {
      const v = r8d2723Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2723Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2723)[0]
    const v = r8d2723Of(key)!
    v.text = '污染'
    expect(r8d2723Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2723Of(bad)).toBeNull()
      expect(r8d2723Line(bad)).toBe('')
      expect(r8d2723Level(bad)).toBe(0)
      expect(isR8D2723(bad)).toBe(false)
    }
  })

  it('r8d2723Ids 与表键一致', () => {
    expect(r8d2723Ids()).toEqual(Object.keys(R8D2723))
  })

  it('r8d2723Level / isR8D2723 一致', () => {
    for (const key of Object.keys(R8D2723)) expect(r8d2723Level(key)).toBe(r8d2723Of(key)!.level)
    const hit = Object.keys(R8D2723).find((k) => r8d2723Level(k) >= 3)!
    expect(isR8D2723(hit)).toBe(true)
    expect(isR8D2723('nope')).toBe(false)
  })

  it('r8d2723Line 含文字', () => {
    const key = Object.keys(R8D2723)[0]
    expect(r8d2723Line(key)).toContain(r8d2723Of(key)!.text)
  })
})
