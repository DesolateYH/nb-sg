import { describe, it, expect } from 'vitest'
import { R8D0815, r8d0815Of, r8d0815Line, r8d0815Level, isR8D0815, r8d0815Ids } from '../shared/social/npcR8d0815'

describe('NPC 刚强胆', () => {
  it('每人都有刚强胆记录', () => {
    for (const key of Object.keys(R8D0815)) {
      const v = r8d0815Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0815Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0815)[0]
    const v = r8d0815Of(key)!
    v.text = '污染'
    expect(r8d0815Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0815Of(bad)).toBeNull()
      expect(r8d0815Line(bad)).toBe('')
      expect(r8d0815Level(bad)).toBe(0)
      expect(isR8D0815(bad)).toBe(false)
    }
  })

  it('r8d0815Ids 与表键一致', () => {
    expect(r8d0815Ids()).toEqual(Object.keys(R8D0815))
  })

  it('r8d0815Level / isR8D0815 一致', () => {
    for (const key of Object.keys(R8D0815)) expect(r8d0815Level(key)).toBe(r8d0815Of(key)!.level)
    const hit = Object.keys(R8D0815).find((k) => r8d0815Level(k) >= 5)!
    expect(isR8D0815(hit)).toBe(true)
    expect(isR8D0815('nope')).toBe(false)
  })

  it('r8d0815Line 含文字', () => {
    const key = Object.keys(R8D0815)[0]
    expect(r8d0815Line(key)).toContain(r8d0815Of(key)!.text)
  })
})
