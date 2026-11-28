import { describe, it, expect } from 'vitest'
import { R8D0088, r8d0088Of, r8d0088Line, r8d0088Level, isR8D0088, r8d0088Ids } from '../shared/social/npcR8d0088'

describe('NPC 清白度', () => {
  it('每人都有清白度记录', () => {
    for (const key of Object.keys(R8D0088)) {
      const v = r8d0088Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0088Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0088)[0]
    const v = r8d0088Of(key)!
    v.text = '污染'
    expect(r8d0088Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0088Of(bad)).toBeNull()
      expect(r8d0088Line(bad)).toBe('')
      expect(r8d0088Level(bad)).toBe(0)
      expect(isR8D0088(bad)).toBe(false)
    }
  })

  it('r8d0088Ids 与表键一致', () => {
    expect(r8d0088Ids()).toEqual(Object.keys(R8D0088))
  })

  it('r8d0088Level / isR8D0088 一致', () => {
    for (const key of Object.keys(R8D0088)) expect(r8d0088Level(key)).toBe(r8d0088Of(key)!.level)
    const hit = Object.keys(R8D0088).find((k) => r8d0088Level(k) >= 3)!
    expect(isR8D0088(hit)).toBe(true)
    expect(isR8D0088('nope')).toBe(false)
  })

  it('r8d0088Line 含文字', () => {
    const key = Object.keys(R8D0088)[0]
    expect(r8d0088Line(key)).toContain(r8d0088Of(key)!.text)
  })
})
