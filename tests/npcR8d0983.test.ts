import { describe, it, expect } from 'vitest'
import { R8D0983, r8d0983Of, r8d0983Line, r8d0983Level, isR8D0983, r8d0983Ids } from '../shared/social/npcR8d0983'

describe('NPC 勤俭锋', () => {
  it('每人都有勤俭锋记录', () => {
    for (const key of Object.keys(R8D0983)) {
      const v = r8d0983Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0983Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0983)[0]
    const v = r8d0983Of(key)!
    v.text = '污染'
    expect(r8d0983Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0983Of(bad)).toBeNull()
      expect(r8d0983Line(bad)).toBe('')
      expect(r8d0983Level(bad)).toBe(0)
      expect(isR8D0983(bad)).toBe(false)
    }
  })

  it('r8d0983Ids 与表键一致', () => {
    expect(r8d0983Ids()).toEqual(Object.keys(R8D0983))
  })

  it('r8d0983Level / isR8D0983 一致', () => {
    for (const key of Object.keys(R8D0983)) expect(r8d0983Level(key)).toBe(r8d0983Of(key)!.level)
    const hit = Object.keys(R8D0983).find((k) => r8d0983Level(k) >= 3)!
    expect(isR8D0983(hit)).toBe(true)
    expect(isR8D0983('nope')).toBe(false)
  })

  it('r8d0983Line 含文字', () => {
    const key = Object.keys(R8D0983)[0]
    expect(r8d0983Line(key)).toContain(r8d0983Of(key)!.text)
  })
})
