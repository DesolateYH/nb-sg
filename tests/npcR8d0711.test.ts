import { describe, it, expect } from 'vitest'
import { R8D0711, r8d0711Of, r8d0711Line, r8d0711Level, isR8D0711, r8d0711Ids } from '../shared/social/npcR8d0711'

describe('NPC 从容骨', () => {
  it('每人都有从容骨记录', () => {
    for (const key of Object.keys(R8D0711)) {
      const v = r8d0711Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0711Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0711)[0]
    const v = r8d0711Of(key)!
    v.text = '污染'
    expect(r8d0711Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0711Of(bad)).toBeNull()
      expect(r8d0711Line(bad)).toBe('')
      expect(r8d0711Level(bad)).toBe(0)
      expect(isR8D0711(bad)).toBe(false)
    }
  })

  it('r8d0711Ids 与表键一致', () => {
    expect(r8d0711Ids()).toEqual(Object.keys(R8D0711))
  })

  it('r8d0711Level / isR8D0711 一致', () => {
    for (const key of Object.keys(R8D0711)) expect(r8d0711Level(key)).toBe(r8d0711Of(key)!.level)
    const hit = Object.keys(R8D0711).find((k) => r8d0711Level(k) >= 1)!
    expect(isR8D0711(hit)).toBe(true)
    expect(isR8D0711('nope')).toBe(false)
  })

  it('r8d0711Line 含文字', () => {
    const key = Object.keys(R8D0711)[0]
    expect(r8d0711Line(key)).toContain(r8d0711Of(key)!.text)
  })
})
