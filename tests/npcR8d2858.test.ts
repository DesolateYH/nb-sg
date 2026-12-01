import { describe, it, expect } from 'vitest'
import { R8D2858, r8d2858Of, r8d2858Line, r8d2858Level, isR8D2858, r8d2858Ids } from '../shared/social/npcR8d2858'

describe('NPC 善良肃', () => {
  it('每人都有善良肃记录', () => {
    for (const key of Object.keys(R8D2858)) {
      const v = r8d2858Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2858Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2858)[0]
    const v = r8d2858Of(key)!
    v.text = '污染'
    expect(r8d2858Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2858Of(bad)).toBeNull()
      expect(r8d2858Line(bad)).toBe('')
      expect(r8d2858Level(bad)).toBe(0)
      expect(isR8D2858(bad)).toBe(false)
    }
  })

  it('r8d2858Ids 与表键一致', () => {
    expect(r8d2858Ids()).toEqual(Object.keys(R8D2858))
  })

  it('r8d2858Level / isR8D2858 一致', () => {
    for (const key of Object.keys(R8D2858)) expect(r8d2858Level(key)).toBe(r8d2858Of(key)!.level)
    const hit = Object.keys(R8D2858).find((k) => r8d2858Level(k) >= 3)!
    expect(isR8D2858(hit)).toBe(true)
    expect(isR8D2858('nope')).toBe(false)
  })

  it('r8d2858Line 含文字', () => {
    const key = Object.keys(R8D2858)[0]
    expect(r8d2858Line(key)).toContain(r8d2858Of(key)!.text)
  })
})
