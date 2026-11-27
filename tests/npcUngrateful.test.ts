import { describe, it, expect } from 'vitest'
import { UNGRATEFULS, ungratefulOf, ungratefulLine, ungratefulLevel, isUngrateful, ungratefulIds } from '../shared/social/npcUngrateful'

describe('NPC 忘恩', () => {
  it('每人都有忘恩记录', () => {
    for (const key of Object.keys(UNGRATEFULS)) {
      const v = ungratefulOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('ungratefulOf 返回副本，未知给 null', () => {
    const key = Object.keys(UNGRATEFULS)[0]
    const v = ungratefulOf(key)!
    v.text = '污染'
    expect(ungratefulOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(ungratefulOf(bad)).toBeNull()
      expect(ungratefulLine(bad)).toBe('')
      expect(ungratefulLevel(bad)).toBe(0)
      expect(isUngrateful(bad)).toBe(false)
    }
  })

  it('ungratefulIds 与表键一致', () => {
    expect(ungratefulIds()).toEqual(Object.keys(UNGRATEFULS))
  })

  it('ungratefulLevel / isUngrateful 一致', () => {
    for (const key of Object.keys(UNGRATEFULS)) expect(ungratefulLevel(key)).toBe(ungratefulOf(key)!.level)
    const hit = Object.keys(UNGRATEFULS).find((k) => ungratefulLevel(k) >= 6)!
    expect(isUngrateful(hit)).toBe(true)
    expect(isUngrateful('nope')).toBe(false)
  })

  it('ungratefulLine 含文字', () => {
    const key = Object.keys(UNGRATEFULS)[0]
    expect(ungratefulLine(key)).toContain(ungratefulOf(key)!.text)
  })
})
