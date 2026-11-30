import { describe, it, expect } from 'vitest'
import { R8D1029, r8d1029Of, r8d1029Line, r8d1029Level, isR8D1029, r8d1029Ids } from '../shared/social/npcR8d1029'

describe('NPC 忠厚志', () => {
  it('每人都有忠厚志记录', () => {
    for (const key of Object.keys(R8D1029)) {
      const v = r8d1029Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1029Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1029)[0]
    const v = r8d1029Of(key)!
    v.text = '污染'
    expect(r8d1029Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1029Of(bad)).toBeNull()
      expect(r8d1029Line(bad)).toBe('')
      expect(r8d1029Level(bad)).toBe(0)
      expect(isR8D1029(bad)).toBe(false)
    }
  })

  it('r8d1029Ids 与表键一致', () => {
    expect(r8d1029Ids()).toEqual(Object.keys(R8D1029))
  })

  it('r8d1029Level / isR8D1029 一致', () => {
    for (const key of Object.keys(R8D1029)) expect(r8d1029Level(key)).toBe(r8d1029Of(key)!.level)
    const hit = Object.keys(R8D1029).find((k) => r8d1029Level(k) >= 4)!
    expect(isR8D1029(hit)).toBe(true)
    expect(isR8D1029('nope')).toBe(false)
  })

  it('r8d1029Line 含文字', () => {
    const key = Object.keys(R8D1029)[0]
    expect(r8d1029Line(key)).toContain(r8d1029Of(key)!.text)
  })
})
