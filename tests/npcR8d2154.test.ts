import { describe, it, expect } from 'vitest'
import { R8D2154, r8d2154Of, r8d2154Line, r8d2154Level, isR8D2154, r8d2154Ids } from '../shared/social/npcR8d2154'

describe('NPC 仗义姿', () => {
  it('每人都有仗义姿记录', () => {
    for (const key of Object.keys(R8D2154)) {
      const v = r8d2154Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2154Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2154)[0]
    const v = r8d2154Of(key)!
    v.text = '污染'
    expect(r8d2154Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2154Of(bad)).toBeNull()
      expect(r8d2154Line(bad)).toBe('')
      expect(r8d2154Level(bad)).toBe(0)
      expect(isR8D2154(bad)).toBe(false)
    }
  })

  it('r8d2154Ids 与表键一致', () => {
    expect(r8d2154Ids()).toEqual(Object.keys(R8D2154))
  })

  it('r8d2154Level / isR8D2154 一致', () => {
    for (const key of Object.keys(R8D2154)) expect(r8d2154Level(key)).toBe(r8d2154Of(key)!.level)
    const hit = Object.keys(R8D2154).find((k) => r8d2154Level(k) >= 4)!
    expect(isR8D2154(hit)).toBe(true)
    expect(isR8D2154('nope')).toBe(false)
  })

  it('r8d2154Line 含文字', () => {
    const key = Object.keys(R8D2154)[0]
    expect(r8d2154Line(key)).toContain(r8d2154Of(key)!.text)
  })
})
