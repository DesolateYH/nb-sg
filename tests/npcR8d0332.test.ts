import { describe, it, expect } from 'vitest'
import { R8D0332, r8d0332Of, r8d0332Line, r8d0332Level, isR8D0332, r8d0332Ids } from '../shared/social/npcR8d0332'

describe('NPC 热情心', () => {
  it('每人都有热情心记录', () => {
    for (const key of Object.keys(R8D0332)) {
      const v = r8d0332Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0332Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0332)[0]
    const v = r8d0332Of(key)!
    v.text = '污染'
    expect(r8d0332Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0332Of(bad)).toBeNull()
      expect(r8d0332Line(bad)).toBe('')
      expect(r8d0332Level(bad)).toBe(0)
      expect(isR8D0332(bad)).toBe(false)
    }
  })

  it('r8d0332Ids 与表键一致', () => {
    expect(r8d0332Ids()).toEqual(Object.keys(R8D0332))
  })

  it('r8d0332Level / isR8D0332 一致', () => {
    for (const key of Object.keys(R8D0332)) expect(r8d0332Level(key)).toBe(r8d0332Of(key)!.level)
    const hit = Object.keys(R8D0332).find((k) => r8d0332Level(k) >= 2)!
    expect(isR8D0332(hit)).toBe(true)
    expect(isR8D0332('nope')).toBe(false)
  })

  it('r8d0332Line 含文字', () => {
    const key = Object.keys(R8D0332)[0]
    expect(r8d0332Line(key)).toContain(r8d0332Of(key)!.text)
  })
})
