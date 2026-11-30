import { describe, it, expect } from 'vitest'
import { R8D2008, r8d2008Of, r8d2008Line, r8d2008Level, isR8D2008, r8d2008Ids } from '../shared/social/npcR8d2008'

describe('NPC 沉稳风', () => {
  it('每人都有沉稳风记录', () => {
    for (const key of Object.keys(R8D2008)) {
      const v = r8d2008Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2008Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2008)[0]
    const v = r8d2008Of(key)!
    v.text = '污染'
    expect(r8d2008Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2008Of(bad)).toBeNull()
      expect(r8d2008Line(bad)).toBe('')
      expect(r8d2008Level(bad)).toBe(0)
      expect(isR8D2008(bad)).toBe(false)
    }
  })

  it('r8d2008Ids 与表键一致', () => {
    expect(r8d2008Ids()).toEqual(Object.keys(R8D2008))
  })

  it('r8d2008Level / isR8D2008 一致', () => {
    for (const key of Object.keys(R8D2008)) expect(r8d2008Level(key)).toBe(r8d2008Of(key)!.level)
    const hit = Object.keys(R8D2008).find((k) => r8d2008Level(k) >= 3)!
    expect(isR8D2008(hit)).toBe(true)
    expect(isR8D2008('nope')).toBe(false)
  })

  it('r8d2008Line 含文字', () => {
    const key = Object.keys(R8D2008)[0]
    expect(r8d2008Line(key)).toContain(r8d2008Of(key)!.text)
  })
})
