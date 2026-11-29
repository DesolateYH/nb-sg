import { describe, it, expect } from 'vitest'
import { R8D0858, r8d0858Of, r8d0858Line, r8d0858Level, isR8D0858, r8d0858Ids } from '../shared/social/npcR8d0858'

describe('NPC 善良胆', () => {
  it('每人都有善良胆记录', () => {
    for (const key of Object.keys(R8D0858)) {
      const v = r8d0858Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0858Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0858)[0]
    const v = r8d0858Of(key)!
    v.text = '污染'
    expect(r8d0858Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0858Of(bad)).toBeNull()
      expect(r8d0858Line(bad)).toBe('')
      expect(r8d0858Level(bad)).toBe(0)
      expect(isR8D0858(bad)).toBe(false)
    }
  })

  it('r8d0858Ids 与表键一致', () => {
    expect(r8d0858Ids()).toEqual(Object.keys(R8D0858))
  })

  it('r8d0858Level / isR8D0858 一致', () => {
    for (const key of Object.keys(R8D0858)) expect(r8d0858Level(key)).toBe(r8d0858Of(key)!.level)
    const hit = Object.keys(R8D0858).find((k) => r8d0858Level(k) >= 3)!
    expect(isR8D0858(hit)).toBe(true)
    expect(isR8D0858('nope')).toBe(false)
  })

  it('r8d0858Line 含文字', () => {
    const key = Object.keys(R8D0858)[0]
    expect(r8d0858Line(key)).toContain(r8d0858Of(key)!.text)
  })
})
