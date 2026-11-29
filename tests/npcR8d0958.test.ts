import { describe, it, expect } from 'vitest'
import { R8D0958, r8d0958Of, r8d0958Line, r8d0958Level, isR8D0958, r8d0958Ids } from '../shared/social/npcR8d0958'

describe('NPC 善良锋', () => {
  it('每人都有善良锋记录', () => {
    for (const key of Object.keys(R8D0958)) {
      const v = r8d0958Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0958Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0958)[0]
    const v = r8d0958Of(key)!
    v.text = '污染'
    expect(r8d0958Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0958Of(bad)).toBeNull()
      expect(r8d0958Line(bad)).toBe('')
      expect(r8d0958Level(bad)).toBe(0)
      expect(isR8D0958(bad)).toBe(false)
    }
  })

  it('r8d0958Ids 与表键一致', () => {
    expect(r8d0958Ids()).toEqual(Object.keys(R8D0958))
  })

  it('r8d0958Level / isR8D0958 一致', () => {
    for (const key of Object.keys(R8D0958)) expect(r8d0958Level(key)).toBe(r8d0958Of(key)!.level)
    const hit = Object.keys(R8D0958).find((k) => r8d0958Level(k) >= 3)!
    expect(isR8D0958(hit)).toBe(true)
    expect(isR8D0958('nope')).toBe(false)
  })

  it('r8d0958Line 含文字', () => {
    const key = Object.keys(R8D0958)[0]
    expect(r8d0958Line(key)).toContain(r8d0958Of(key)!.text)
  })
})
