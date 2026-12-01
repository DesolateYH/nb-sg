import { describe, it, expect } from 'vitest'
import { R8D2332, r8d2332Of, r8d2332Line, r8d2332Level, isR8D2332, r8d2332Ids } from '../shared/social/npcR8d2332'

describe('NPC 热情魂', () => {
  it('每人都有热情魂记录', () => {
    for (const key of Object.keys(R8D2332)) {
      const v = r8d2332Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2332Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2332)[0]
    const v = r8d2332Of(key)!
    v.text = '污染'
    expect(r8d2332Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2332Of(bad)).toBeNull()
      expect(r8d2332Line(bad)).toBe('')
      expect(r8d2332Level(bad)).toBe(0)
      expect(isR8D2332(bad)).toBe(false)
    }
  })

  it('r8d2332Ids 与表键一致', () => {
    expect(r8d2332Ids()).toEqual(Object.keys(R8D2332))
  })

  it('r8d2332Level / isR8D2332 一致', () => {
    for (const key of Object.keys(R8D2332)) expect(r8d2332Level(key)).toBe(r8d2332Of(key)!.level)
    const hit = Object.keys(R8D2332).find((k) => r8d2332Level(k) >= 2)!
    expect(isR8D2332(hit)).toBe(true)
    expect(isR8D2332('nope')).toBe(false)
  })

  it('r8d2332Line 含文字', () => {
    const key = Object.keys(R8D2332)[0]
    expect(r8d2332Line(key)).toContain(r8d2332Of(key)!.text)
  })
})
