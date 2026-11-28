import { describe, it, expect } from 'vitest'
import { R8D0152, r8d0152Of, r8d0152Line, r8d0152Level, isR8D0152, r8d0152Ids } from '../shared/social/npcR8d0152'

describe('NPC 耿直感', () => {
  it('每人都有耿直感记录', () => {
    for (const key of Object.keys(R8D0152)) {
      const v = r8d0152Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0152Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0152)[0]
    const v = r8d0152Of(key)!
    v.text = '污染'
    expect(r8d0152Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0152Of(bad)).toBeNull()
      expect(r8d0152Line(bad)).toBe('')
      expect(r8d0152Level(bad)).toBe(0)
      expect(isR8D0152(bad)).toBe(false)
    }
  })

  it('r8d0152Ids 与表键一致', () => {
    expect(r8d0152Ids()).toEqual(Object.keys(R8D0152))
  })

  it('r8d0152Level / isR8D0152 一致', () => {
    for (const key of Object.keys(R8D0152)) expect(r8d0152Level(key)).toBe(r8d0152Of(key)!.level)
    const hit = Object.keys(R8D0152).find((k) => r8d0152Level(k) >= 2)!
    expect(isR8D0152(hit)).toBe(true)
    expect(isR8D0152('nope')).toBe(false)
  })

  it('r8d0152Line 含文字', () => {
    const key = Object.keys(R8D0152)[0]
    expect(r8d0152Line(key)).toContain(r8d0152Of(key)!.text)
  })
})
