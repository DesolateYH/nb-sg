import { describe, it, expect } from 'vitest'
import { R8D0818, r8d0818Of, r8d0818Line, r8d0818Level, isR8D0818, r8d0818Ids } from '../shared/social/npcR8d0818'

describe('NPC 勤勉胆', () => {
  it('每人都有勤勉胆记录', () => {
    for (const key of Object.keys(R8D0818)) {
      const v = r8d0818Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0818Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0818)[0]
    const v = r8d0818Of(key)!
    v.text = '污染'
    expect(r8d0818Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0818Of(bad)).toBeNull()
      expect(r8d0818Line(bad)).toBe('')
      expect(r8d0818Level(bad)).toBe(0)
      expect(isR8D0818(bad)).toBe(false)
    }
  })

  it('r8d0818Ids 与表键一致', () => {
    expect(r8d0818Ids()).toEqual(Object.keys(R8D0818))
  })

  it('r8d0818Level / isR8D0818 一致', () => {
    for (const key of Object.keys(R8D0818)) expect(r8d0818Level(key)).toBe(r8d0818Of(key)!.level)
    const hit = Object.keys(R8D0818).find((k) => r8d0818Level(k) >= 3)!
    expect(isR8D0818(hit)).toBe(true)
    expect(isR8D0818('nope')).toBe(false)
  })

  it('r8d0818Line 含文字', () => {
    const key = Object.keys(R8D0818)[0]
    expect(r8d0818Line(key)).toContain(r8d0818Of(key)!.text)
  })
})
