import { describe, it, expect } from 'vitest'
import { R8D0253, r8d0253Of, r8d0253Line, r8d0253Level, isR8D0253, r8d0253Ids } from '../shared/social/npcR8d0253'

describe('NPC 刚直性', () => {
  it('每人都有刚直性记录', () => {
    for (const key of Object.keys(R8D0253)) {
      const v = r8d0253Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0253Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0253)[0]
    const v = r8d0253Of(key)!
    v.text = '污染'
    expect(r8d0253Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0253Of(bad)).toBeNull()
      expect(r8d0253Line(bad)).toBe('')
      expect(r8d0253Level(bad)).toBe(0)
      expect(isR8D0253(bad)).toBe(false)
    }
  })

  it('r8d0253Ids 与表键一致', () => {
    expect(r8d0253Ids()).toEqual(Object.keys(R8D0253))
  })

  it('r8d0253Level / isR8D0253 一致', () => {
    for (const key of Object.keys(R8D0253)) expect(r8d0253Level(key)).toBe(r8d0253Of(key)!.level)
    const hit = Object.keys(R8D0253).find((k) => r8d0253Level(k) >= 3)!
    expect(isR8D0253(hit)).toBe(true)
    expect(isR8D0253('nope')).toBe(false)
  })

  it('r8d0253Line 含文字', () => {
    const key = Object.keys(R8D0253)[0]
    expect(r8d0253Line(key)).toContain(r8d0253Of(key)!.text)
  })
})
