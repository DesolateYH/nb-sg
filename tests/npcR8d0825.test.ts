import { describe, it, expect } from 'vitest'
import { R8D0825, r8d0825Of, r8d0825Line, r8d0825Level, isR8D0825, r8d0825Ids } from '../shared/social/npcR8d0825'

describe('NPC 耐心胆', () => {
  it('每人都有耐心胆记录', () => {
    for (const key of Object.keys(R8D0825)) {
      const v = r8d0825Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0825Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0825)[0]
    const v = r8d0825Of(key)!
    v.text = '污染'
    expect(r8d0825Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0825Of(bad)).toBeNull()
      expect(r8d0825Line(bad)).toBe('')
      expect(r8d0825Level(bad)).toBe(0)
      expect(isR8D0825(bad)).toBe(false)
    }
  })

  it('r8d0825Ids 与表键一致', () => {
    expect(r8d0825Ids()).toEqual(Object.keys(R8D0825))
  })

  it('r8d0825Level / isR8D0825 一致', () => {
    for (const key of Object.keys(R8D0825)) expect(r8d0825Level(key)).toBe(r8d0825Of(key)!.level)
    const hit = Object.keys(R8D0825).find((k) => r8d0825Level(k) >= 5)!
    expect(isR8D0825(hit)).toBe(true)
    expect(isR8D0825('nope')).toBe(false)
  })

  it('r8d0825Line 含文字', () => {
    const key = Object.keys(R8D0825)[0]
    expect(r8d0825Line(key)).toContain(r8d0825Of(key)!.text)
  })
})
