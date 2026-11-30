import { describe, it, expect } from 'vitest'
import { R8D2117, r8d2117Of, r8d2117Line, r8d2117Level, isR8D2117, r8d2117Ids } from '../shared/social/npcR8d2117'

describe('NPC 执着姿', () => {
  it('每人都有执着姿记录', () => {
    for (const key of Object.keys(R8D2117)) {
      const v = r8d2117Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2117Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2117)[0]
    const v = r8d2117Of(key)!
    v.text = '污染'
    expect(r8d2117Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2117Of(bad)).toBeNull()
      expect(r8d2117Line(bad)).toBe('')
      expect(r8d2117Level(bad)).toBe(0)
      expect(isR8D2117(bad)).toBe(false)
    }
  })

  it('r8d2117Ids 与表键一致', () => {
    expect(r8d2117Ids()).toEqual(Object.keys(R8D2117))
  })

  it('r8d2117Level / isR8D2117 一致', () => {
    for (const key of Object.keys(R8D2117)) expect(r8d2117Level(key)).toBe(r8d2117Of(key)!.level)
    const hit = Object.keys(R8D2117).find((k) => r8d2117Level(k) >= 2)!
    expect(isR8D2117(hit)).toBe(true)
    expect(isR8D2117('nope')).toBe(false)
  })

  it('r8d2117Line 含文字', () => {
    const key = Object.keys(R8D2117)[0]
    expect(r8d2117Line(key)).toContain(r8d2117Of(key)!.text)
  })
})
