import { describe, it, expect } from 'vitest'
import { R8D0965, r8d0965Of, r8d0965Line, r8d0965Level, isR8D0965, r8d0965Ids } from '../shared/social/npcR8d0965'

describe('NPC 自信锋', () => {
  it('每人都有自信锋记录', () => {
    for (const key of Object.keys(R8D0965)) {
      const v = r8d0965Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0965Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0965)[0]
    const v = r8d0965Of(key)!
    v.text = '污染'
    expect(r8d0965Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0965Of(bad)).toBeNull()
      expect(r8d0965Line(bad)).toBe('')
      expect(r8d0965Level(bad)).toBe(0)
      expect(isR8D0965(bad)).toBe(false)
    }
  })

  it('r8d0965Ids 与表键一致', () => {
    expect(r8d0965Ids()).toEqual(Object.keys(R8D0965))
  })

  it('r8d0965Level / isR8D0965 一致', () => {
    for (const key of Object.keys(R8D0965)) expect(r8d0965Level(key)).toBe(r8d0965Of(key)!.level)
    const hit = Object.keys(R8D0965).find((k) => r8d0965Level(k) >= 5)!
    expect(isR8D0965(hit)).toBe(true)
    expect(isR8D0965('nope')).toBe(false)
  })

  it('r8d0965Line 含文字', () => {
    const key = Object.keys(R8D0965)[0]
    expect(r8d0965Line(key)).toContain(r8d0965Of(key)!.text)
  })
})
