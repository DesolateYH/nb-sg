import { describe, it, expect } from 'vitest'
import { R8D0769, r8d0769Of, r8d0769Line, r8d0769Level, isR8D0769, r8d0769Ids } from '../shared/social/npcR8d0769'

describe('NPC 英勇骨', () => {
  it('每人都有英勇骨记录', () => {
    for (const key of Object.keys(R8D0769)) {
      const v = r8d0769Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0769Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0769)[0]
    const v = r8d0769Of(key)!
    v.text = '污染'
    expect(r8d0769Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0769Of(bad)).toBeNull()
      expect(r8d0769Line(bad)).toBe('')
      expect(r8d0769Level(bad)).toBe(0)
      expect(isR8D0769(bad)).toBe(false)
    }
  })

  it('r8d0769Ids 与表键一致', () => {
    expect(r8d0769Ids()).toEqual(Object.keys(R8D0769))
  })

  it('r8d0769Level / isR8D0769 一致', () => {
    for (const key of Object.keys(R8D0769)) expect(r8d0769Level(key)).toBe(r8d0769Of(key)!.level)
    const hit = Object.keys(R8D0769).find((k) => r8d0769Level(k) >= 4)!
    expect(isR8D0769(hit)).toBe(true)
    expect(isR8D0769('nope')).toBe(false)
  })

  it('r8d0769Line 含文字', () => {
    const key = Object.keys(R8D0769)[0]
    expect(r8d0769Line(key)).toContain(r8d0769Of(key)!.text)
  })
})
