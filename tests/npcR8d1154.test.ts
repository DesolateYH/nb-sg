import { describe, it, expect } from 'vitest'
import { R8D1154, r8d1154Of, r8d1154Line, r8d1154Level, isR8D1154, r8d1154Ids } from '../shared/social/npcR8d1154'

describe('NPC 仗义情', () => {
  it('每人都有仗义情记录', () => {
    for (const key of Object.keys(R8D1154)) {
      const v = r8d1154Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1154Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1154)[0]
    const v = r8d1154Of(key)!
    v.text = '污染'
    expect(r8d1154Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1154Of(bad)).toBeNull()
      expect(r8d1154Line(bad)).toBe('')
      expect(r8d1154Level(bad)).toBe(0)
      expect(isR8D1154(bad)).toBe(false)
    }
  })

  it('r8d1154Ids 与表键一致', () => {
    expect(r8d1154Ids()).toEqual(Object.keys(R8D1154))
  })

  it('r8d1154Level / isR8D1154 一致', () => {
    for (const key of Object.keys(R8D1154)) expect(r8d1154Level(key)).toBe(r8d1154Of(key)!.level)
    const hit = Object.keys(R8D1154).find((k) => r8d1154Level(k) >= 4)!
    expect(isR8D1154(hit)).toBe(true)
    expect(isR8D1154('nope')).toBe(false)
  })

  it('r8d1154Line 含文字', () => {
    const key = Object.keys(R8D1154)[0]
    expect(r8d1154Line(key)).toContain(r8d1154Of(key)!.text)
  })
})
