import { describe, it, expect } from 'vitest'
import { R8D1006, r8d1006Of, r8d1006Line, r8d1006Level, isR8D1006, r8d1006Ids } from '../shared/social/npcR8d1006'

describe('NPC 果敢志', () => {
  it('每人都有果敢志记录', () => {
    for (const key of Object.keys(R8D1006)) {
      const v = r8d1006Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1006Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1006)[0]
    const v = r8d1006Of(key)!
    v.text = '污染'
    expect(r8d1006Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1006Of(bad)).toBeNull()
      expect(r8d1006Line(bad)).toBe('')
      expect(r8d1006Level(bad)).toBe(0)
      expect(isR8D1006(bad)).toBe(false)
    }
  })

  it('r8d1006Ids 与表键一致', () => {
    expect(r8d1006Ids()).toEqual(Object.keys(R8D1006))
  })

  it('r8d1006Level / isR8D1006 一致', () => {
    for (const key of Object.keys(R8D1006)) expect(r8d1006Level(key)).toBe(r8d1006Of(key)!.level)
    const hit = Object.keys(R8D1006).find((k) => r8d1006Level(k) >= 1)!
    expect(isR8D1006(hit)).toBe(true)
    expect(isR8D1006('nope')).toBe(false)
  })

  it('r8d1006Line 含文字', () => {
    const key = Object.keys(R8D1006)[0]
    expect(r8d1006Line(key)).toContain(r8d1006Of(key)!.text)
  })
})
