import { describe, it, expect } from 'vitest'
import { R8D0534, r8d0534Of, r8d0534Line, r8d0534Level, isR8D0534, r8d0534Ids } from '../shared/social/npcR8d0534'

describe('NPC 乐观神', () => {
  it('每人都有乐观神记录', () => {
    for (const key of Object.keys(R8D0534)) {
      const v = r8d0534Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0534Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0534)[0]
    const v = r8d0534Of(key)!
    v.text = '污染'
    expect(r8d0534Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0534Of(bad)).toBeNull()
      expect(r8d0534Line(bad)).toBe('')
      expect(r8d0534Level(bad)).toBe(0)
      expect(isR8D0534(bad)).toBe(false)
    }
  })

  it('r8d0534Ids 与表键一致', () => {
    expect(r8d0534Ids()).toEqual(Object.keys(R8D0534))
  })

  it('r8d0534Level / isR8D0534 一致', () => {
    for (const key of Object.keys(R8D0534)) expect(r8d0534Level(key)).toBe(r8d0534Of(key)!.level)
    const hit = Object.keys(R8D0534).find((k) => r8d0534Level(k) >= 4)!
    expect(isR8D0534(hit)).toBe(true)
    expect(isR8D0534('nope')).toBe(false)
  })

  it('r8d0534Line 含文字', () => {
    const key = Object.keys(R8D0534)[0]
    expect(r8d0534Line(key)).toContain(r8d0534Of(key)!.text)
  })
})
