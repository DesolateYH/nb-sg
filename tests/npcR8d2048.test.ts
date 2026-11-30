import { describe, it, expect } from 'vitest'
import { R8D2048, r8d2048Of, r8d2048Line, r8d2048Level, isR8D2048, r8d2048Ids } from '../shared/social/npcR8d2048'

describe('NPC 老练风', () => {
  it('每人都有老练风记录', () => {
    for (const key of Object.keys(R8D2048)) {
      const v = r8d2048Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2048Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2048)[0]
    const v = r8d2048Of(key)!
    v.text = '污染'
    expect(r8d2048Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2048Of(bad)).toBeNull()
      expect(r8d2048Line(bad)).toBe('')
      expect(r8d2048Level(bad)).toBe(0)
      expect(isR8D2048(bad)).toBe(false)
    }
  })

  it('r8d2048Ids 与表键一致', () => {
    expect(r8d2048Ids()).toEqual(Object.keys(R8D2048))
  })

  it('r8d2048Level / isR8D2048 一致', () => {
    for (const key of Object.keys(R8D2048)) expect(r8d2048Level(key)).toBe(r8d2048Of(key)!.level)
    const hit = Object.keys(R8D2048).find((k) => r8d2048Level(k) >= 3)!
    expect(isR8D2048(hit)).toBe(true)
    expect(isR8D2048('nope')).toBe(false)
  })

  it('r8d2048Line 含文字', () => {
    const key = Object.keys(R8D2048)[0]
    expect(r8d2048Line(key)).toContain(r8d2048Of(key)!.text)
  })
})
