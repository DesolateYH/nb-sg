import { describe, it, expect } from 'vitest'
import { R8D0765, r8d0765Of, r8d0765Line, r8d0765Level, isR8D0765, r8d0765Ids } from '../shared/social/npcR8d0765'

describe('NPC 自信骨', () => {
  it('每人都有自信骨记录', () => {
    for (const key of Object.keys(R8D0765)) {
      const v = r8d0765Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0765Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0765)[0]
    const v = r8d0765Of(key)!
    v.text = '污染'
    expect(r8d0765Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0765Of(bad)).toBeNull()
      expect(r8d0765Line(bad)).toBe('')
      expect(r8d0765Level(bad)).toBe(0)
      expect(isR8D0765(bad)).toBe(false)
    }
  })

  it('r8d0765Ids 与表键一致', () => {
    expect(r8d0765Ids()).toEqual(Object.keys(R8D0765))
  })

  it('r8d0765Level / isR8D0765 一致', () => {
    for (const key of Object.keys(R8D0765)) expect(r8d0765Level(key)).toBe(r8d0765Of(key)!.level)
    const hit = Object.keys(R8D0765).find((k) => r8d0765Level(k) >= 5)!
    expect(isR8D0765(hit)).toBe(true)
    expect(isR8D0765('nope')).toBe(false)
  })

  it('r8d0765Line 含文字', () => {
    const key = Object.keys(R8D0765)[0]
    expect(r8d0765Line(key)).toContain(r8d0765Of(key)!.text)
  })
})
