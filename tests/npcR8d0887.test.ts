import { describe, it, expect } from 'vitest'
import { R8D0887, r8d0887Of, r8d0887Line, r8d0887Level, isR8D0887, r8d0887Ids } from '../shared/social/npcR8d0887'

describe('NPC 廉洁胆', () => {
  it('每人都有廉洁胆记录', () => {
    for (const key of Object.keys(R8D0887)) {
      const v = r8d0887Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0887Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0887)[0]
    const v = r8d0887Of(key)!
    v.text = '污染'
    expect(r8d0887Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0887Of(bad)).toBeNull()
      expect(r8d0887Line(bad)).toBe('')
      expect(r8d0887Level(bad)).toBe(0)
      expect(isR8D0887(bad)).toBe(false)
    }
  })

  it('r8d0887Ids 与表键一致', () => {
    expect(r8d0887Ids()).toEqual(Object.keys(R8D0887))
  })

  it('r8d0887Level / isR8D0887 一致', () => {
    for (const key of Object.keys(R8D0887)) expect(r8d0887Level(key)).toBe(r8d0887Of(key)!.level)
    const hit = Object.keys(R8D0887).find((k) => r8d0887Level(k) >= 2)!
    expect(isR8D0887(hit)).toBe(true)
    expect(isR8D0887('nope')).toBe(false)
  })

  it('r8d0887Line 含文字', () => {
    const key = Object.keys(R8D0887)[0]
    expect(r8d0887Line(key)).toContain(r8d0887Of(key)!.text)
  })
})
