import { describe, it, expect } from 'vitest'
import { R8D0078, r8d0078Of, r8d0078Line, r8d0078Level, isR8D0078, r8d0078Ids } from '../shared/social/npcR8d0078'

describe('NPC 真诚度', () => {
  it('每人都有真诚度记录', () => {
    for (const key of Object.keys(R8D0078)) {
      const v = r8d0078Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0078Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0078)[0]
    const v = r8d0078Of(key)!
    v.text = '污染'
    expect(r8d0078Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0078Of(bad)).toBeNull()
      expect(r8d0078Line(bad)).toBe('')
      expect(r8d0078Level(bad)).toBe(0)
      expect(isR8D0078(bad)).toBe(false)
    }
  })

  it('r8d0078Ids 与表键一致', () => {
    expect(r8d0078Ids()).toEqual(Object.keys(R8D0078))
  })

  it('r8d0078Level / isR8D0078 一致', () => {
    for (const key of Object.keys(R8D0078)) expect(r8d0078Level(key)).toBe(r8d0078Of(key)!.level)
    const hit = Object.keys(R8D0078).find((k) => r8d0078Level(k) >= 3)!
    expect(isR8D0078(hit)).toBe(true)
    expect(isR8D0078('nope')).toBe(false)
  })

  it('r8d0078Line 含文字', () => {
    const key = Object.keys(R8D0078)[0]
    expect(r8d0078Line(key)).toContain(r8d0078Of(key)!.text)
  })
})
