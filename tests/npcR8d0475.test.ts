import { describe, it, expect } from 'vitest'
import { R8D0475, r8d0475Of, r8d0475Line, r8d0475Level, isR8D0475, r8d0475Ids } from '../shared/social/npcR8d0475'

describe('NPC 豪放气', () => {
  it('每人都有豪放气记录', () => {
    for (const key of Object.keys(R8D0475)) {
      const v = r8d0475Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0475Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0475)[0]
    const v = r8d0475Of(key)!
    v.text = '污染'
    expect(r8d0475Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0475Of(bad)).toBeNull()
      expect(r8d0475Line(bad)).toBe('')
      expect(r8d0475Level(bad)).toBe(0)
      expect(isR8D0475(bad)).toBe(false)
    }
  })

  it('r8d0475Ids 与表键一致', () => {
    expect(r8d0475Ids()).toEqual(Object.keys(R8D0475))
  })

  it('r8d0475Level / isR8D0475 一致', () => {
    for (const key of Object.keys(R8D0475)) expect(r8d0475Level(key)).toBe(r8d0475Of(key)!.level)
    const hit = Object.keys(R8D0475).find((k) => r8d0475Level(k) >= 5)!
    expect(isR8D0475(hit)).toBe(true)
    expect(isR8D0475('nope')).toBe(false)
  })

  it('r8d0475Line 含文字', () => {
    const key = Object.keys(R8D0475)[0]
    expect(r8d0475Line(key)).toContain(r8d0475Of(key)!.text)
  })
})
