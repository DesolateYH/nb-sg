import { describe, it, expect } from 'vitest'
import { R8D0329, r8d0329Of, r8d0329Line, r8d0329Level, isR8D0329, r8d0329Ids } from '../shared/social/npcR8d0329'

describe('NPC 忠厚心', () => {
  it('每人都有忠厚心记录', () => {
    for (const key of Object.keys(R8D0329)) {
      const v = r8d0329Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0329Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0329)[0]
    const v = r8d0329Of(key)!
    v.text = '污染'
    expect(r8d0329Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0329Of(bad)).toBeNull()
      expect(r8d0329Line(bad)).toBe('')
      expect(r8d0329Level(bad)).toBe(0)
      expect(isR8D0329(bad)).toBe(false)
    }
  })

  it('r8d0329Ids 与表键一致', () => {
    expect(r8d0329Ids()).toEqual(Object.keys(R8D0329))
  })

  it('r8d0329Level / isR8D0329 一致', () => {
    for (const key of Object.keys(R8D0329)) expect(r8d0329Level(key)).toBe(r8d0329Of(key)!.level)
    const hit = Object.keys(R8D0329).find((k) => r8d0329Level(k) >= 4)!
    expect(isR8D0329(hit)).toBe(true)
    expect(isR8D0329('nope')).toBe(false)
  })

  it('r8d0329Line 含文字', () => {
    const key = Object.keys(R8D0329)[0]
    expect(r8d0329Line(key)).toContain(r8d0329Of(key)!.text)
  })
})
