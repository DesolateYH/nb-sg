import { describe, it, expect } from 'vitest'
import { R8D1804, r8d1804Of, r8d1804Line, r8d1804Level, isR8D1804, r8d1804Ids } from '../shared/social/npcR8d1804'

describe('NPC 伶俐格', () => {
  it('每人都有伶俐格记录', () => {
    for (const key of Object.keys(R8D1804)) {
      const v = r8d1804Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1804Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1804)[0]
    const v = r8d1804Of(key)!
    v.text = '污染'
    expect(r8d1804Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1804Of(bad)).toBeNull()
      expect(r8d1804Line(bad)).toBe('')
      expect(r8d1804Level(bad)).toBe(0)
      expect(isR8D1804(bad)).toBe(false)
    }
  })

  it('r8d1804Ids 与表键一致', () => {
    expect(r8d1804Ids()).toEqual(Object.keys(R8D1804))
  })

  it('r8d1804Level / isR8D1804 一致', () => {
    for (const key of Object.keys(R8D1804)) expect(r8d1804Level(key)).toBe(r8d1804Of(key)!.level)
    const hit = Object.keys(R8D1804).find((k) => r8d1804Level(k) >= 4)!
    expect(isR8D1804(hit)).toBe(true)
    expect(isR8D1804('nope')).toBe(false)
  })

  it('r8d1804Line 含文字', () => {
    const key = Object.keys(R8D1804)[0]
    expect(r8d1804Line(key)).toContain(r8d1804Of(key)!.text)
  })
})
