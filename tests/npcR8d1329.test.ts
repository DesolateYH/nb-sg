import { describe, it, expect } from 'vitest'
import { R8D1329, r8d1329Of, r8d1329Line, r8d1329Level, isR8D1329, r8d1329Ids } from '../shared/social/npcR8d1329'

describe('NPC 忠厚念', () => {
  it('每人都有忠厚念记录', () => {
    for (const key of Object.keys(R8D1329)) {
      const v = r8d1329Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1329Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1329)[0]
    const v = r8d1329Of(key)!
    v.text = '污染'
    expect(r8d1329Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1329Of(bad)).toBeNull()
      expect(r8d1329Line(bad)).toBe('')
      expect(r8d1329Level(bad)).toBe(0)
      expect(isR8D1329(bad)).toBe(false)
    }
  })

  it('r8d1329Ids 与表键一致', () => {
    expect(r8d1329Ids()).toEqual(Object.keys(R8D1329))
  })

  it('r8d1329Level / isR8D1329 一致', () => {
    for (const key of Object.keys(R8D1329)) expect(r8d1329Level(key)).toBe(r8d1329Of(key)!.level)
    const hit = Object.keys(R8D1329).find((k) => r8d1329Level(k) >= 4)!
    expect(isR8D1329(hit)).toBe(true)
    expect(isR8D1329('nope')).toBe(false)
  })

  it('r8d1329Line 含文字', () => {
    const key = Object.keys(R8D1329)[0]
    expect(r8d1329Line(key)).toContain(r8d1329Of(key)!.text)
  })
})
