import { describe, it, expect } from 'vitest'
import { R8D2329, r8d2329Of, r8d2329Line, r8d2329Level, isR8D2329, r8d2329Ids } from '../shared/social/npcR8d2329'

describe('NPC 忠厚魂', () => {
  it('每人都有忠厚魂记录', () => {
    for (const key of Object.keys(R8D2329)) {
      const v = r8d2329Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2329Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2329)[0]
    const v = r8d2329Of(key)!
    v.text = '污染'
    expect(r8d2329Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2329Of(bad)).toBeNull()
      expect(r8d2329Line(bad)).toBe('')
      expect(r8d2329Level(bad)).toBe(0)
      expect(isR8D2329(bad)).toBe(false)
    }
  })

  it('r8d2329Ids 与表键一致', () => {
    expect(r8d2329Ids()).toEqual(Object.keys(R8D2329))
  })

  it('r8d2329Level / isR8D2329 一致', () => {
    for (const key of Object.keys(R8D2329)) expect(r8d2329Level(key)).toBe(r8d2329Of(key)!.level)
    const hit = Object.keys(R8D2329).find((k) => r8d2329Level(k) >= 4)!
    expect(isR8D2329(hit)).toBe(true)
    expect(isR8D2329('nope')).toBe(false)
  })

  it('r8d2329Line 含文字', () => {
    const key = Object.keys(R8D2329)[0]
    expect(r8d2329Line(key)).toContain(r8d2329Of(key)!.text)
  })
})
