import { describe, it, expect } from 'vitest'
import { R8D2871, r8d2871Of, r8d2871Line, r8d2871Level, isR8D2871, r8d2871Ids } from '../shared/social/npcR8d2871'

describe('NPC 大胆肃', () => {
  it('每人都有大胆肃记录', () => {
    for (const key of Object.keys(R8D2871)) {
      const v = r8d2871Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2871Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2871)[0]
    const v = r8d2871Of(key)!
    v.text = '污染'
    expect(r8d2871Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2871Of(bad)).toBeNull()
      expect(r8d2871Line(bad)).toBe('')
      expect(r8d2871Level(bad)).toBe(0)
      expect(isR8D2871(bad)).toBe(false)
    }
  })

  it('r8d2871Ids 与表键一致', () => {
    expect(r8d2871Ids()).toEqual(Object.keys(R8D2871))
  })

  it('r8d2871Level / isR8D2871 一致', () => {
    for (const key of Object.keys(R8D2871)) expect(r8d2871Level(key)).toBe(r8d2871Of(key)!.level)
    const hit = Object.keys(R8D2871).find((k) => r8d2871Level(k) >= 1)!
    expect(isR8D2871(hit)).toBe(true)
    expect(isR8D2871('nope')).toBe(false)
  })

  it('r8d2871Line 含文字', () => {
    const key = Object.keys(R8D2871)[0]
    expect(r8d2871Line(key)).toContain(r8d2871Of(key)!.text)
  })
})
