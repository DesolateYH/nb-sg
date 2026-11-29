import { describe, it, expect } from 'vitest'
import { R8D0934, r8d0934Of, r8d0934Line, r8d0934Level, isR8D0934, r8d0934Ids } from '../shared/social/npcR8d0934'

describe('NPC 乐观锋', () => {
  it('每人都有乐观锋记录', () => {
    for (const key of Object.keys(R8D0934)) {
      const v = r8d0934Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0934Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0934)[0]
    const v = r8d0934Of(key)!
    v.text = '污染'
    expect(r8d0934Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0934Of(bad)).toBeNull()
      expect(r8d0934Line(bad)).toBe('')
      expect(r8d0934Level(bad)).toBe(0)
      expect(isR8D0934(bad)).toBe(false)
    }
  })

  it('r8d0934Ids 与表键一致', () => {
    expect(r8d0934Ids()).toEqual(Object.keys(R8D0934))
  })

  it('r8d0934Level / isR8D0934 一致', () => {
    for (const key of Object.keys(R8D0934)) expect(r8d0934Level(key)).toBe(r8d0934Of(key)!.level)
    const hit = Object.keys(R8D0934).find((k) => r8d0934Level(k) >= 4)!
    expect(isR8D0934(hit)).toBe(true)
    expect(isR8D0934('nope')).toBe(false)
  })

  it('r8d0934Line 含文字', () => {
    const key = Object.keys(R8D0934)[0]
    expect(r8d0934Line(key)).toContain(r8d0934Of(key)!.text)
  })
})
