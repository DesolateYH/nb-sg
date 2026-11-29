import { describe, it, expect } from 'vitest'
import { R8D0827, r8d0827Of, r8d0827Line, r8d0827Level, isR8D0827, r8d0827Ids } from '../shared/social/npcR8d0827'

describe('NPC 稳重胆', () => {
  it('每人都有稳重胆记录', () => {
    for (const key of Object.keys(R8D0827)) {
      const v = r8d0827Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0827Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0827)[0]
    const v = r8d0827Of(key)!
    v.text = '污染'
    expect(r8d0827Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0827Of(bad)).toBeNull()
      expect(r8d0827Line(bad)).toBe('')
      expect(r8d0827Level(bad)).toBe(0)
      expect(isR8D0827(bad)).toBe(false)
    }
  })

  it('r8d0827Ids 与表键一致', () => {
    expect(r8d0827Ids()).toEqual(Object.keys(R8D0827))
  })

  it('r8d0827Level / isR8D0827 一致', () => {
    for (const key of Object.keys(R8D0827)) expect(r8d0827Level(key)).toBe(r8d0827Of(key)!.level)
    const hit = Object.keys(R8D0827).find((k) => r8d0827Level(k) >= 2)!
    expect(isR8D0827(hit)).toBe(true)
    expect(isR8D0827('nope')).toBe(false)
  })

  it('r8d0827Line 含文字', () => {
    const key = Object.keys(R8D0827)[0]
    expect(r8d0827Line(key)).toContain(r8d0827Of(key)!.text)
  })
})
