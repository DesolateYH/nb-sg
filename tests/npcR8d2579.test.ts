import { describe, it, expect } from 'vitest'
import { R8D2579, r8d2579Of, r8d2579Line, r8d2579Level, isR8D2579, r8d2579Ids } from '../shared/social/npcR8d2579'

describe('NPC 细腻锐', () => {
  it('每人都有细腻锐记录', () => {
    for (const key of Object.keys(R8D2579)) {
      const v = r8d2579Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2579Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2579)[0]
    const v = r8d2579Of(key)!
    v.text = '污染'
    expect(r8d2579Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2579Of(bad)).toBeNull()
      expect(r8d2579Line(bad)).toBe('')
      expect(r8d2579Level(bad)).toBe(0)
      expect(isR8D2579(bad)).toBe(false)
    }
  })

  it('r8d2579Ids 与表键一致', () => {
    expect(r8d2579Ids()).toEqual(Object.keys(R8D2579))
  })

  it('r8d2579Level / isR8D2579 一致', () => {
    for (const key of Object.keys(R8D2579)) expect(r8d2579Level(key)).toBe(r8d2579Of(key)!.level)
    const hit = Object.keys(R8D2579).find((k) => r8d2579Level(k) >= 4)!
    expect(isR8D2579(hit)).toBe(true)
    expect(isR8D2579('nope')).toBe(false)
  })

  it('r8d2579Line 含文字', () => {
    const key = Object.keys(R8D2579)[0]
    expect(r8d2579Line(key)).toContain(r8d2579Of(key)!.text)
  })
})
