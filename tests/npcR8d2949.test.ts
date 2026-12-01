import { describe, it, expect } from 'vitest'
import { R8D2949, r8d2949Of, r8d2949Line, r8d2949Level, isR8D2949, r8d2949Ids } from '../shared/social/npcR8d2949'

describe('NPC 圆滑穆', () => {
  it('每人都有圆滑穆记录', () => {
    for (const key of Object.keys(R8D2949)) {
      const v = r8d2949Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2949Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2949)[0]
    const v = r8d2949Of(key)!
    v.text = '污染'
    expect(r8d2949Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2949Of(bad)).toBeNull()
      expect(r8d2949Line(bad)).toBe('')
      expect(r8d2949Level(bad)).toBe(0)
      expect(isR8D2949(bad)).toBe(false)
    }
  })

  it('r8d2949Ids 与表键一致', () => {
    expect(r8d2949Ids()).toEqual(Object.keys(R8D2949))
  })

  it('r8d2949Level / isR8D2949 一致', () => {
    for (const key of Object.keys(R8D2949)) expect(r8d2949Level(key)).toBe(r8d2949Of(key)!.level)
    const hit = Object.keys(R8D2949).find((k) => r8d2949Level(k) >= 4)!
    expect(isR8D2949(hit)).toBe(true)
    expect(isR8D2949('nope')).toBe(false)
  })

  it('r8d2949Line 含文字', () => {
    const key = Object.keys(R8D2949)[0]
    expect(r8d2949Line(key)).toContain(r8d2949Of(key)!.text)
  })
})
