import { describe, it, expect } from 'vitest'
import { R8D0008, r8d0008Of, r8d0008Line, r8d0008Level, isR8D0008, r8d0008Ids } from '../shared/social/npcR8d0008'

describe('NPC 沉稳度', () => {
  it('每人都有沉稳度记录', () => {
    for (const key of Object.keys(R8D0008)) {
      const v = r8d0008Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0008Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0008)[0]
    const v = r8d0008Of(key)!
    v.text = '污染'
    expect(r8d0008Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0008Of(bad)).toBeNull()
      expect(r8d0008Line(bad)).toBe('')
      expect(r8d0008Level(bad)).toBe(0)
      expect(isR8D0008(bad)).toBe(false)
    }
  })

  it('r8d0008Ids 与表键一致', () => {
    expect(r8d0008Ids()).toEqual(Object.keys(R8D0008))
  })

  it('r8d0008Level / isR8D0008 一致', () => {
    for (const key of Object.keys(R8D0008)) expect(r8d0008Level(key)).toBe(r8d0008Of(key)!.level)
    const hit = Object.keys(R8D0008).find((k) => r8d0008Level(k) >= 3)!
    expect(isR8D0008(hit)).toBe(true)
    expect(isR8D0008('nope')).toBe(false)
  })

  it('r8d0008Line 含文字', () => {
    const key = Object.keys(R8D0008)[0]
    expect(r8d0008Line(key)).toContain(r8d0008Of(key)!.text)
  })
})
