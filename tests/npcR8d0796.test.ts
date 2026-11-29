import { describe, it, expect } from 'vitest'
import { R8D0796, r8d0796Of, r8d0796Line, r8d0796Level, isR8D0796, r8d0796Ids } from '../shared/social/npcR8d0796'

describe('NPC 专心骨', () => {
  it('每人都有专心骨记录', () => {
    for (const key of Object.keys(R8D0796)) {
      const v = r8d0796Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0796Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0796)[0]
    const v = r8d0796Of(key)!
    v.text = '污染'
    expect(r8d0796Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0796Of(bad)).toBeNull()
      expect(r8d0796Line(bad)).toBe('')
      expect(r8d0796Level(bad)).toBe(0)
      expect(isR8D0796(bad)).toBe(false)
    }
  })

  it('r8d0796Ids 与表键一致', () => {
    expect(r8d0796Ids()).toEqual(Object.keys(R8D0796))
  })

  it('r8d0796Level / isR8D0796 一致', () => {
    for (const key of Object.keys(R8D0796)) expect(r8d0796Level(key)).toBe(r8d0796Of(key)!.level)
    const hit = Object.keys(R8D0796).find((k) => r8d0796Level(k) >= 1)!
    expect(isR8D0796(hit)).toBe(true)
    expect(isR8D0796('nope')).toBe(false)
  })

  it('r8d0796Line 含文字', () => {
    const key = Object.keys(R8D0796)[0]
    expect(r8d0796Line(key)).toContain(r8d0796Of(key)!.text)
  })
})
