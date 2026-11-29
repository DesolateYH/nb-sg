import { describe, it, expect } from 'vitest'
import { R8D0874, r8d0874Of, r8d0874Line, r8d0874Level, isR8D0874, r8d0874Ids } from '../shared/social/npcR8d0874'

describe('NPC 粗犷胆', () => {
  it('每人都有粗犷胆记录', () => {
    for (const key of Object.keys(R8D0874)) {
      const v = r8d0874Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0874Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0874)[0]
    const v = r8d0874Of(key)!
    v.text = '污染'
    expect(r8d0874Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0874Of(bad)).toBeNull()
      expect(r8d0874Line(bad)).toBe('')
      expect(r8d0874Level(bad)).toBe(0)
      expect(isR8D0874(bad)).toBe(false)
    }
  })

  it('r8d0874Ids 与表键一致', () => {
    expect(r8d0874Ids()).toEqual(Object.keys(R8D0874))
  })

  it('r8d0874Level / isR8D0874 一致', () => {
    for (const key of Object.keys(R8D0874)) expect(r8d0874Level(key)).toBe(r8d0874Of(key)!.level)
    const hit = Object.keys(R8D0874).find((k) => r8d0874Level(k) >= 4)!
    expect(isR8D0874(hit)).toBe(true)
    expect(isR8D0874('nope')).toBe(false)
  })

  it('r8d0874Line 含文字', () => {
    const key = Object.keys(R8D0874)[0]
    expect(r8d0874Line(key)).toContain(r8d0874Of(key)!.text)
  })
})
