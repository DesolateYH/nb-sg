import { describe, it, expect } from 'vitest'
import { R8D1711, r8d1711Of, r8d1711Line, r8d1711Level, isR8D1711, r8d1711Ids } from '../shared/social/npcR8d1711'

describe('NPC 从容品', () => {
  it('每人都有从容品记录', () => {
    for (const key of Object.keys(R8D1711)) {
      const v = r8d1711Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1711Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1711)[0]
    const v = r8d1711Of(key)!
    v.text = '污染'
    expect(r8d1711Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1711Of(bad)).toBeNull()
      expect(r8d1711Line(bad)).toBe('')
      expect(r8d1711Level(bad)).toBe(0)
      expect(isR8D1711(bad)).toBe(false)
    }
  })

  it('r8d1711Ids 与表键一致', () => {
    expect(r8d1711Ids()).toEqual(Object.keys(R8D1711))
  })

  it('r8d1711Level / isR8D1711 一致', () => {
    for (const key of Object.keys(R8D1711)) expect(r8d1711Level(key)).toBe(r8d1711Of(key)!.level)
    const hit = Object.keys(R8D1711).find((k) => r8d1711Level(k) >= 1)!
    expect(isR8D1711(hit)).toBe(true)
    expect(isR8D1711('nope')).toBe(false)
  })

  it('r8d1711Line 含文字', () => {
    const key = Object.keys(R8D1711)[0]
    expect(r8d1711Line(key)).toContain(r8d1711Of(key)!.text)
  })
})
