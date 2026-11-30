import { describe, it, expect } from 'vitest'
import { R8D1858, r8d1858Of, r8d1858Line, r8d1858Level, isR8D1858, r8d1858Ids } from '../shared/social/npcR8d1858'

describe('NPC 善良格', () => {
  it('每人都有善良格记录', () => {
    for (const key of Object.keys(R8D1858)) {
      const v = r8d1858Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1858Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1858)[0]
    const v = r8d1858Of(key)!
    v.text = '污染'
    expect(r8d1858Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1858Of(bad)).toBeNull()
      expect(r8d1858Line(bad)).toBe('')
      expect(r8d1858Level(bad)).toBe(0)
      expect(isR8D1858(bad)).toBe(false)
    }
  })

  it('r8d1858Ids 与表键一致', () => {
    expect(r8d1858Ids()).toEqual(Object.keys(R8D1858))
  })

  it('r8d1858Level / isR8D1858 一致', () => {
    for (const key of Object.keys(R8D1858)) expect(r8d1858Level(key)).toBe(r8d1858Of(key)!.level)
    const hit = Object.keys(R8D1858).find((k) => r8d1858Level(k) >= 3)!
    expect(isR8D1858(hit)).toBe(true)
    expect(isR8D1858('nope')).toBe(false)
  })

  it('r8d1858Line 含文字', () => {
    const key = Object.keys(R8D1858)[0]
    expect(r8d1858Line(key)).toContain(r8d1858Of(key)!.text)
  })
})
