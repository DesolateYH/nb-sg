import { describe, it, expect } from 'vitest'
import { R8D2029, r8d2029Of, r8d2029Line, r8d2029Level, isR8D2029, r8d2029Ids } from '../shared/social/npcR8d2029'

describe('NPC 忠厚风', () => {
  it('每人都有忠厚风记录', () => {
    for (const key of Object.keys(R8D2029)) {
      const v = r8d2029Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2029Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2029)[0]
    const v = r8d2029Of(key)!
    v.text = '污染'
    expect(r8d2029Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2029Of(bad)).toBeNull()
      expect(r8d2029Line(bad)).toBe('')
      expect(r8d2029Level(bad)).toBe(0)
      expect(isR8D2029(bad)).toBe(false)
    }
  })

  it('r8d2029Ids 与表键一致', () => {
    expect(r8d2029Ids()).toEqual(Object.keys(R8D2029))
  })

  it('r8d2029Level / isR8D2029 一致', () => {
    for (const key of Object.keys(R8D2029)) expect(r8d2029Level(key)).toBe(r8d2029Of(key)!.level)
    const hit = Object.keys(R8D2029).find((k) => r8d2029Level(k) >= 4)!
    expect(isR8D2029(hit)).toBe(true)
    expect(isR8D2029('nope')).toBe(false)
  })

  it('r8d2029Line 含文字', () => {
    const key = Object.keys(R8D2029)[0]
    expect(r8d2029Line(key)).toContain(r8d2029Of(key)!.text)
  })
})
