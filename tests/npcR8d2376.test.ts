import { describe, it, expect } from 'vitest'
import { R8D2376, r8d2376Of, r8d2376Line, r8d2376Level, isR8D2376, r8d2376Ids } from '../shared/social/npcR8d2376'

describe('NPC 直率魂', () => {
  it('每人都有直率魂记录', () => {
    for (const key of Object.keys(R8D2376)) {
      const v = r8d2376Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2376Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2376)[0]
    const v = r8d2376Of(key)!
    v.text = '污染'
    expect(r8d2376Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2376Of(bad)).toBeNull()
      expect(r8d2376Line(bad)).toBe('')
      expect(r8d2376Level(bad)).toBe(0)
      expect(isR8D2376(bad)).toBe(false)
    }
  })

  it('r8d2376Ids 与表键一致', () => {
    expect(r8d2376Ids()).toEqual(Object.keys(R8D2376))
  })

  it('r8d2376Level / isR8D2376 一致', () => {
    for (const key of Object.keys(R8D2376)) expect(r8d2376Level(key)).toBe(r8d2376Of(key)!.level)
    const hit = Object.keys(R8D2376).find((k) => r8d2376Level(k) >= 1)!
    expect(isR8D2376(hit)).toBe(true)
    expect(isR8D2376('nope')).toBe(false)
  })

  it('r8d2376Line 含文字', () => {
    const key = Object.keys(R8D2376)[0]
    expect(r8d2376Line(key)).toContain(r8d2376Of(key)!.text)
  })
})
