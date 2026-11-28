import { describe, it, expect } from 'vitest'
import { R8D0117, r8d0117Of, r8d0117Line, r8d0117Level, isR8D0117, r8d0117Ids } from '../shared/social/npcR8d0117'

describe('NPC 执着感', () => {
  it('每人都有执着感记录', () => {
    for (const key of Object.keys(R8D0117)) {
      const v = r8d0117Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0117Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0117)[0]
    const v = r8d0117Of(key)!
    v.text = '污染'
    expect(r8d0117Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0117Of(bad)).toBeNull()
      expect(r8d0117Line(bad)).toBe('')
      expect(r8d0117Level(bad)).toBe(0)
      expect(isR8D0117(bad)).toBe(false)
    }
  })

  it('r8d0117Ids 与表键一致', () => {
    expect(r8d0117Ids()).toEqual(Object.keys(R8D0117))
  })

  it('r8d0117Level / isR8D0117 一致', () => {
    for (const key of Object.keys(R8D0117)) expect(r8d0117Level(key)).toBe(r8d0117Of(key)!.level)
    const hit = Object.keys(R8D0117).find((k) => r8d0117Level(k) >= 2)!
    expect(isR8D0117(hit)).toBe(true)
    expect(isR8D0117('nope')).toBe(false)
  })

  it('r8d0117Line 含文字', () => {
    const key = Object.keys(R8D0117)[0]
    expect(r8d0117Line(key)).toContain(r8d0117Of(key)!.text)
  })
})
