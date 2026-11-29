import { describe, it, expect } from 'vitest'
import { R8D0629, r8d0629Of, r8d0629Line, r8d0629Level, isR8D0629, r8d0629Ids } from '../shared/social/npcR8d0629'

describe('NPC 忠厚韵', () => {
  it('每人都有忠厚韵记录', () => {
    for (const key of Object.keys(R8D0629)) {
      const v = r8d0629Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0629Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0629)[0]
    const v = r8d0629Of(key)!
    v.text = '污染'
    expect(r8d0629Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0629Of(bad)).toBeNull()
      expect(r8d0629Line(bad)).toBe('')
      expect(r8d0629Level(bad)).toBe(0)
      expect(isR8D0629(bad)).toBe(false)
    }
  })

  it('r8d0629Ids 与表键一致', () => {
    expect(r8d0629Ids()).toEqual(Object.keys(R8D0629))
  })

  it('r8d0629Level / isR8D0629 一致', () => {
    for (const key of Object.keys(R8D0629)) expect(r8d0629Level(key)).toBe(r8d0629Of(key)!.level)
    const hit = Object.keys(R8D0629).find((k) => r8d0629Level(k) >= 4)!
    expect(isR8D0629(hit)).toBe(true)
    expect(isR8D0629('nope')).toBe(false)
  })

  it('r8d0629Line 含文字', () => {
    const key = Object.keys(R8D0629)[0]
    expect(r8d0629Line(key)).toContain(r8d0629Of(key)!.text)
  })
})
