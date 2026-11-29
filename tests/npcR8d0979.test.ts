import { describe, it, expect } from 'vitest'
import { R8D0979, r8d0979Of, r8d0979Line, r8d0979Level, isR8D0979, r8d0979Ids } from '../shared/social/npcR8d0979'

describe('NPC 细腻锋', () => {
  it('每人都有细腻锋记录', () => {
    for (const key of Object.keys(R8D0979)) {
      const v = r8d0979Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0979Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0979)[0]
    const v = r8d0979Of(key)!
    v.text = '污染'
    expect(r8d0979Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0979Of(bad)).toBeNull()
      expect(r8d0979Line(bad)).toBe('')
      expect(r8d0979Level(bad)).toBe(0)
      expect(isR8D0979(bad)).toBe(false)
    }
  })

  it('r8d0979Ids 与表键一致', () => {
    expect(r8d0979Ids()).toEqual(Object.keys(R8D0979))
  })

  it('r8d0979Level / isR8D0979 一致', () => {
    for (const key of Object.keys(R8D0979)) expect(r8d0979Level(key)).toBe(r8d0979Of(key)!.level)
    const hit = Object.keys(R8D0979).find((k) => r8d0979Level(k) >= 4)!
    expect(isR8D0979(hit)).toBe(true)
    expect(isR8D0979('nope')).toBe(false)
  })

  it('r8d0979Line 含文字', () => {
    const key = Object.keys(R8D0979)[0]
    expect(r8d0979Line(key)).toContain(r8d0979Of(key)!.text)
  })
})
