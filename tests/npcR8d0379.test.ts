import { describe, it, expect } from 'vitest'
import { R8D0379, r8d0379Of, r8d0379Line, r8d0379Level, isR8D0379, r8d0379Ids } from '../shared/social/npcR8d0379'

describe('NPC 细腻心', () => {
  it('每人都有细腻心记录', () => {
    for (const key of Object.keys(R8D0379)) {
      const v = r8d0379Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0379Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0379)[0]
    const v = r8d0379Of(key)!
    v.text = '污染'
    expect(r8d0379Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0379Of(bad)).toBeNull()
      expect(r8d0379Line(bad)).toBe('')
      expect(r8d0379Level(bad)).toBe(0)
      expect(isR8D0379(bad)).toBe(false)
    }
  })

  it('r8d0379Ids 与表键一致', () => {
    expect(r8d0379Ids()).toEqual(Object.keys(R8D0379))
  })

  it('r8d0379Level / isR8D0379 一致', () => {
    for (const key of Object.keys(R8D0379)) expect(r8d0379Level(key)).toBe(r8d0379Of(key)!.level)
    const hit = Object.keys(R8D0379).find((k) => r8d0379Level(k) >= 4)!
    expect(isR8D0379(hit)).toBe(true)
    expect(isR8D0379('nope')).toBe(false)
  })

  it('r8d0379Line 含文字', () => {
    const key = Object.keys(R8D0379)[0]
    expect(r8d0379Line(key)).toContain(r8d0379Of(key)!.text)
  })
})
