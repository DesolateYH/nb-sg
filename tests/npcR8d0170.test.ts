import { describe, it, expect } from 'vitest'
import { R8D0170, r8d0170Of, r8d0170Line, r8d0170Level, isR8D0170, r8d0170Ids } from '../shared/social/npcR8d0170'

describe('NPC 无畏感', () => {
  it('每人都有无畏感记录', () => {
    for (const key of Object.keys(R8D0170)) {
      const v = r8d0170Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0170Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0170)[0]
    const v = r8d0170Of(key)!
    v.text = '污染'
    expect(r8d0170Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0170Of(bad)).toBeNull()
      expect(r8d0170Line(bad)).toBe('')
      expect(r8d0170Level(bad)).toBe(0)
      expect(isR8D0170(bad)).toBe(false)
    }
  })

  it('r8d0170Ids 与表键一致', () => {
    expect(r8d0170Ids()).toEqual(Object.keys(R8D0170))
  })

  it('r8d0170Level / isR8D0170 一致', () => {
    for (const key of Object.keys(R8D0170)) expect(r8d0170Level(key)).toBe(r8d0170Of(key)!.level)
    const hit = Object.keys(R8D0170).find((k) => r8d0170Level(k) >= 5)!
    expect(isR8D0170(hit)).toBe(true)
    expect(isR8D0170('nope')).toBe(false)
  })

  it('r8d0170Line 含文字', () => {
    const key = Object.keys(R8D0170)[0]
    expect(r8d0170Line(key)).toContain(r8d0170Of(key)!.text)
  })
})
