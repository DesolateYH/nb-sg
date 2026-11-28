import { describe, it, expect } from 'vitest'
import { R8D0488, r8d0488Of, r8d0488Line, r8d0488Level, isR8D0488, r8d0488Ids } from '../shared/social/npcR8d0488'

describe('NPC 清白气', () => {
  it('每人都有清白气记录', () => {
    for (const key of Object.keys(R8D0488)) {
      const v = r8d0488Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0488Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0488)[0]
    const v = r8d0488Of(key)!
    v.text = '污染'
    expect(r8d0488Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0488Of(bad)).toBeNull()
      expect(r8d0488Line(bad)).toBe('')
      expect(r8d0488Level(bad)).toBe(0)
      expect(isR8D0488(bad)).toBe(false)
    }
  })

  it('r8d0488Ids 与表键一致', () => {
    expect(r8d0488Ids()).toEqual(Object.keys(R8D0488))
  })

  it('r8d0488Level / isR8D0488 一致', () => {
    for (const key of Object.keys(R8D0488)) expect(r8d0488Level(key)).toBe(r8d0488Of(key)!.level)
    const hit = Object.keys(R8D0488).find((k) => r8d0488Level(k) >= 3)!
    expect(isR8D0488(hit)).toBe(true)
    expect(isR8D0488('nope')).toBe(false)
  })

  it('r8d0488Line 含文字', () => {
    const key = Object.keys(R8D0488)[0]
    expect(r8d0488Line(key)).toContain(r8d0488Of(key)!.text)
  })
})
