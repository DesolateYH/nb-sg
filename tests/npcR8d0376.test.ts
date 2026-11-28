import { describe, it, expect } from 'vitest'
import { R8D0376, r8d0376Of, r8d0376Line, r8d0376Level, isR8D0376, r8d0376Ids } from '../shared/social/npcR8d0376'

describe('NPC 直率心', () => {
  it('每人都有直率心记录', () => {
    for (const key of Object.keys(R8D0376)) {
      const v = r8d0376Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0376Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0376)[0]
    const v = r8d0376Of(key)!
    v.text = '污染'
    expect(r8d0376Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0376Of(bad)).toBeNull()
      expect(r8d0376Line(bad)).toBe('')
      expect(r8d0376Level(bad)).toBe(0)
      expect(isR8D0376(bad)).toBe(false)
    }
  })

  it('r8d0376Ids 与表键一致', () => {
    expect(r8d0376Ids()).toEqual(Object.keys(R8D0376))
  })

  it('r8d0376Level / isR8D0376 一致', () => {
    for (const key of Object.keys(R8D0376)) expect(r8d0376Level(key)).toBe(r8d0376Of(key)!.level)
    const hit = Object.keys(R8D0376).find((k) => r8d0376Level(k) >= 1)!
    expect(isR8D0376(hit)).toBe(true)
    expect(isR8D0376('nope')).toBe(false)
  })

  it('r8d0376Line 含文字', () => {
    const key = Object.keys(R8D0376)[0]
    expect(r8d0376Line(key)).toContain(r8d0376Of(key)!.text)
  })
})
