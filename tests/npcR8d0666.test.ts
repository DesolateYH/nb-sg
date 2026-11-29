import { describe, it, expect } from 'vitest'
import { R8D0666, r8d0666Of, r8d0666Line, r8d0666Level, isR8D0666, r8d0666Ids } from '../shared/social/npcR8d0666'

describe('NPC 自强韵', () => {
  it('每人都有自强韵记录', () => {
    for (const key of Object.keys(R8D0666)) {
      const v = r8d0666Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0666Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0666)[0]
    const v = r8d0666Of(key)!
    v.text = '污染'
    expect(r8d0666Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0666Of(bad)).toBeNull()
      expect(r8d0666Line(bad)).toBe('')
      expect(r8d0666Level(bad)).toBe(0)
      expect(isR8D0666(bad)).toBe(false)
    }
  })

  it('r8d0666Ids 与表键一致', () => {
    expect(r8d0666Ids()).toEqual(Object.keys(R8D0666))
  })

  it('r8d0666Level / isR8D0666 一致', () => {
    for (const key of Object.keys(R8D0666)) expect(r8d0666Level(key)).toBe(r8d0666Of(key)!.level)
    const hit = Object.keys(R8D0666).find((k) => r8d0666Level(k) >= 1)!
    expect(isR8D0666(hit)).toBe(true)
    expect(isR8D0666('nope')).toBe(false)
  })

  it('r8d0666Line 含文字', () => {
    const key = Object.keys(R8D0666)[0]
    expect(r8d0666Line(key)).toContain(r8d0666Of(key)!.text)
  })
})
