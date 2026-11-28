import { describe, it, expect } from 'vitest'
import { R8D0154, r8d0154Of, r8d0154Line, r8d0154Level, isR8D0154, r8d0154Ids } from '../shared/social/npcR8d0154'

describe('NPC 仗义感', () => {
  it('每人都有仗义感记录', () => {
    for (const key of Object.keys(R8D0154)) {
      const v = r8d0154Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0154Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0154)[0]
    const v = r8d0154Of(key)!
    v.text = '污染'
    expect(r8d0154Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0154Of(bad)).toBeNull()
      expect(r8d0154Line(bad)).toBe('')
      expect(r8d0154Level(bad)).toBe(0)
      expect(isR8D0154(bad)).toBe(false)
    }
  })

  it('r8d0154Ids 与表键一致', () => {
    expect(r8d0154Ids()).toEqual(Object.keys(R8D0154))
  })

  it('r8d0154Level / isR8D0154 一致', () => {
    for (const key of Object.keys(R8D0154)) expect(r8d0154Level(key)).toBe(r8d0154Of(key)!.level)
    const hit = Object.keys(R8D0154).find((k) => r8d0154Level(k) >= 4)!
    expect(isR8D0154(hit)).toBe(true)
    expect(isR8D0154('nope')).toBe(false)
  })

  it('r8d0154Line 含文字', () => {
    const key = Object.keys(R8D0154)[0]
    expect(r8d0154Line(key)).toContain(r8d0154Of(key)!.text)
  })
})
