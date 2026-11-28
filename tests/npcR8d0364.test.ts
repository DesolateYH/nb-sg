import { describe, it, expect } from 'vitest'
import { R8D0364, r8d0364Of, r8d0364Line, r8d0364Level, isR8D0364, r8d0364Ids } from '../shared/social/npcR8d0364'

describe('NPC 滑稽心', () => {
  it('每人都有滑稽心记录', () => {
    for (const key of Object.keys(R8D0364)) {
      const v = r8d0364Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0364Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0364)[0]
    const v = r8d0364Of(key)!
    v.text = '污染'
    expect(r8d0364Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0364Of(bad)).toBeNull()
      expect(r8d0364Line(bad)).toBe('')
      expect(r8d0364Level(bad)).toBe(0)
      expect(isR8D0364(bad)).toBe(false)
    }
  })

  it('r8d0364Ids 与表键一致', () => {
    expect(r8d0364Ids()).toEqual(Object.keys(R8D0364))
  })

  it('r8d0364Level / isR8D0364 一致', () => {
    for (const key of Object.keys(R8D0364)) expect(r8d0364Level(key)).toBe(r8d0364Of(key)!.level)
    const hit = Object.keys(R8D0364).find((k) => r8d0364Level(k) >= 4)!
    expect(isR8D0364(hit)).toBe(true)
    expect(isR8D0364('nope')).toBe(false)
  })

  it('r8d0364Line 含文字', () => {
    const key = Object.keys(R8D0364)[0]
    expect(r8d0364Line(key)).toContain(r8d0364Of(key)!.text)
  })
})
