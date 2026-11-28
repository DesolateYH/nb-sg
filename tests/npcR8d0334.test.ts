import { describe, it, expect } from 'vitest'
import { R8D0334, r8d0334Of, r8d0334Line, r8d0334Level, isR8D0334, r8d0334Ids } from '../shared/social/npcR8d0334'

describe('NPC 乐观心', () => {
  it('每人都有乐观心记录', () => {
    for (const key of Object.keys(R8D0334)) {
      const v = r8d0334Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0334Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0334)[0]
    const v = r8d0334Of(key)!
    v.text = '污染'
    expect(r8d0334Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0334Of(bad)).toBeNull()
      expect(r8d0334Line(bad)).toBe('')
      expect(r8d0334Level(bad)).toBe(0)
      expect(isR8D0334(bad)).toBe(false)
    }
  })

  it('r8d0334Ids 与表键一致', () => {
    expect(r8d0334Ids()).toEqual(Object.keys(R8D0334))
  })

  it('r8d0334Level / isR8D0334 一致', () => {
    for (const key of Object.keys(R8D0334)) expect(r8d0334Level(key)).toBe(r8d0334Of(key)!.level)
    const hit = Object.keys(R8D0334).find((k) => r8d0334Level(k) >= 4)!
    expect(isR8D0334(hit)).toBe(true)
    expect(isR8D0334('nope')).toBe(false)
  })

  it('r8d0334Line 含文字', () => {
    const key = Object.keys(R8D0334)[0]
    expect(r8d0334Line(key)).toContain(r8d0334Of(key)!.text)
  })
})
