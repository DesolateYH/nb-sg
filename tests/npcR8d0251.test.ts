import { describe, it, expect } from 'vitest'
import { R8D0251, r8d0251Of, r8d0251Line, r8d0251Level, isR8D0251, r8d0251Ids } from '../shared/social/npcR8d0251'

describe('NPC 正直性', () => {
  it('每人都有正直性记录', () => {
    for (const key of Object.keys(R8D0251)) {
      const v = r8d0251Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0251Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0251)[0]
    const v = r8d0251Of(key)!
    v.text = '污染'
    expect(r8d0251Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0251Of(bad)).toBeNull()
      expect(r8d0251Line(bad)).toBe('')
      expect(r8d0251Level(bad)).toBe(0)
      expect(isR8D0251(bad)).toBe(false)
    }
  })

  it('r8d0251Ids 与表键一致', () => {
    expect(r8d0251Ids()).toEqual(Object.keys(R8D0251))
  })

  it('r8d0251Level / isR8D0251 一致', () => {
    for (const key of Object.keys(R8D0251)) expect(r8d0251Level(key)).toBe(r8d0251Of(key)!.level)
    const hit = Object.keys(R8D0251).find((k) => r8d0251Level(k) >= 1)!
    expect(isR8D0251(hit)).toBe(true)
    expect(isR8D0251('nope')).toBe(false)
  })

  it('r8d0251Line 含文字', () => {
    const key = Object.keys(R8D0251)[0]
    expect(r8d0251Line(key)).toContain(r8d0251Of(key)!.text)
  })
})
