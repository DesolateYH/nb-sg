import { describe, it, expect } from 'vitest'
import { R8D0804, r8d0804Of, r8d0804Line, r8d0804Level, isR8D0804, r8d0804Ids } from '../shared/social/npcR8d0804'

describe('NPC 伶俐胆', () => {
  it('每人都有伶俐胆记录', () => {
    for (const key of Object.keys(R8D0804)) {
      const v = r8d0804Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0804Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0804)[0]
    const v = r8d0804Of(key)!
    v.text = '污染'
    expect(r8d0804Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0804Of(bad)).toBeNull()
      expect(r8d0804Line(bad)).toBe('')
      expect(r8d0804Level(bad)).toBe(0)
      expect(isR8D0804(bad)).toBe(false)
    }
  })

  it('r8d0804Ids 与表键一致', () => {
    expect(r8d0804Ids()).toEqual(Object.keys(R8D0804))
  })

  it('r8d0804Level / isR8D0804 一致', () => {
    for (const key of Object.keys(R8D0804)) expect(r8d0804Level(key)).toBe(r8d0804Of(key)!.level)
    const hit = Object.keys(R8D0804).find((k) => r8d0804Level(k) >= 4)!
    expect(isR8D0804(hit)).toBe(true)
    expect(isR8D0804('nope')).toBe(false)
  })

  it('r8d0804Line 含文字', () => {
    const key = Object.keys(R8D0804)[0]
    expect(r8d0804Line(key)).toContain(r8d0804Of(key)!.text)
  })
})
