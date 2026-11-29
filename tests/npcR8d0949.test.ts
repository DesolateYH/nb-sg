import { describe, it, expect } from 'vitest'
import { R8D0949, r8d0949Of, r8d0949Line, r8d0949Level, isR8D0949, r8d0949Ids } from '../shared/social/npcR8d0949'

describe('NPC 圆滑锋', () => {
  it('每人都有圆滑锋记录', () => {
    for (const key of Object.keys(R8D0949)) {
      const v = r8d0949Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0949Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0949)[0]
    const v = r8d0949Of(key)!
    v.text = '污染'
    expect(r8d0949Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0949Of(bad)).toBeNull()
      expect(r8d0949Line(bad)).toBe('')
      expect(r8d0949Level(bad)).toBe(0)
      expect(isR8D0949(bad)).toBe(false)
    }
  })

  it('r8d0949Ids 与表键一致', () => {
    expect(r8d0949Ids()).toEqual(Object.keys(R8D0949))
  })

  it('r8d0949Level / isR8D0949 一致', () => {
    for (const key of Object.keys(R8D0949)) expect(r8d0949Level(key)).toBe(r8d0949Of(key)!.level)
    const hit = Object.keys(R8D0949).find((k) => r8d0949Level(k) >= 4)!
    expect(isR8D0949(hit)).toBe(true)
    expect(isR8D0949('nope')).toBe(false)
  })

  it('r8d0949Line 含文字', () => {
    const key = Object.keys(R8D0949)[0]
    expect(r8d0949Line(key)).toContain(r8d0949Of(key)!.text)
  })
})
