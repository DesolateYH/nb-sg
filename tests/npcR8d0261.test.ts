import { describe, it, expect } from 'vitest'
import { R8D0261, r8d0261Of, r8d0261Line, r8d0261Level, isR8D0261, r8d0261Ids } from '../shared/social/npcR8d0261'

describe('NPC 幽默性', () => {
  it('每人都有幽默性记录', () => {
    for (const key of Object.keys(R8D0261)) {
      const v = r8d0261Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0261Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0261)[0]
    const v = r8d0261Of(key)!
    v.text = '污染'
    expect(r8d0261Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0261Of(bad)).toBeNull()
      expect(r8d0261Line(bad)).toBe('')
      expect(r8d0261Level(bad)).toBe(0)
      expect(isR8D0261(bad)).toBe(false)
    }
  })

  it('r8d0261Ids 与表键一致', () => {
    expect(r8d0261Ids()).toEqual(Object.keys(R8D0261))
  })

  it('r8d0261Level / isR8D0261 一致', () => {
    for (const key of Object.keys(R8D0261)) expect(r8d0261Level(key)).toBe(r8d0261Of(key)!.level)
    const hit = Object.keys(R8D0261).find((k) => r8d0261Level(k) >= 1)!
    expect(isR8D0261(hit)).toBe(true)
    expect(isR8D0261('nope')).toBe(false)
  })

  it('r8d0261Line 含文字', () => {
    const key = Object.keys(R8D0261)[0]
    expect(r8d0261Line(key)).toContain(r8d0261Of(key)!.text)
  })
})
