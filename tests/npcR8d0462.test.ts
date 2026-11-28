import { describe, it, expect } from 'vitest'
import { R8D0462, r8d0462Of, r8d0462Line, r8d0462Level, isR8D0462, r8d0462Ids } from '../shared/social/npcR8d0462'

describe('NPC 诙谐气', () => {
  it('每人都有诙谐气记录', () => {
    for (const key of Object.keys(R8D0462)) {
      const v = r8d0462Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0462Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0462)[0]
    const v = r8d0462Of(key)!
    v.text = '污染'
    expect(r8d0462Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0462Of(bad)).toBeNull()
      expect(r8d0462Line(bad)).toBe('')
      expect(r8d0462Level(bad)).toBe(0)
      expect(isR8D0462(bad)).toBe(false)
    }
  })

  it('r8d0462Ids 与表键一致', () => {
    expect(r8d0462Ids()).toEqual(Object.keys(R8D0462))
  })

  it('r8d0462Level / isR8D0462 一致', () => {
    for (const key of Object.keys(R8D0462)) expect(r8d0462Level(key)).toBe(r8d0462Of(key)!.level)
    const hit = Object.keys(R8D0462).find((k) => r8d0462Level(k) >= 2)!
    expect(isR8D0462(hit)).toBe(true)
    expect(isR8D0462('nope')).toBe(false)
  })

  it('r8d0462Line 含文字', () => {
    const key = Object.keys(R8D0462)[0]
    expect(r8d0462Line(key)).toContain(r8d0462Of(key)!.text)
  })
})
