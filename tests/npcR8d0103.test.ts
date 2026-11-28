import { describe, it, expect } from 'vitest'
import { R8D0103, r8d0103Of, r8d0103Line, r8d0103Level, isR8D0103, r8d0103Ids } from '../shared/social/npcR8d0103'

describe('NPC 机敏感', () => {
  it('每人都有机敏感记录', () => {
    for (const key of Object.keys(R8D0103)) {
      const v = r8d0103Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0103Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0103)[0]
    const v = r8d0103Of(key)!
    v.text = '污染'
    expect(r8d0103Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0103Of(bad)).toBeNull()
      expect(r8d0103Line(bad)).toBe('')
      expect(r8d0103Level(bad)).toBe(0)
      expect(isR8D0103(bad)).toBe(false)
    }
  })

  it('r8d0103Ids 与表键一致', () => {
    expect(r8d0103Ids()).toEqual(Object.keys(R8D0103))
  })

  it('r8d0103Level / isR8D0103 一致', () => {
    for (const key of Object.keys(R8D0103)) expect(r8d0103Level(key)).toBe(r8d0103Of(key)!.level)
    const hit = Object.keys(R8D0103).find((k) => r8d0103Level(k) >= 3)!
    expect(isR8D0103(hit)).toBe(true)
    expect(isR8D0103('nope')).toBe(false)
  })

  it('r8d0103Line 含文字', () => {
    const key = Object.keys(R8D0103)[0]
    expect(r8d0103Line(key)).toContain(r8d0103Of(key)!.text)
  })
})
