import { describe, it, expect } from 'vitest'
import { ELOQUENTS, eloquentOf, eloquentLine, eloquentLevel, isEloquent, eloquentIds } from '../shared/social/npcEloquent'

describe('NPC 健谈', () => {
  it('每人都有健谈记录', () => {
    for (const key of Object.keys(ELOQUENTS)) {
      const v = eloquentOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('eloquentOf 返回副本，未知给 null', () => {
    const key = Object.keys(ELOQUENTS)[0]
    const v = eloquentOf(key)!
    v.text = '污染'
    expect(eloquentOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(eloquentOf(bad)).toBeNull()
      expect(eloquentLine(bad)).toBe('')
      expect(eloquentLevel(bad)).toBe(0)
      expect(isEloquent(bad)).toBe(false)
    }
  })

  it('eloquentIds 与表键一致', () => {
    expect(eloquentIds()).toEqual(Object.keys(ELOQUENTS))
  })

  it('eloquentLevel / isEloquent 一致', () => {
    for (const key of Object.keys(ELOQUENTS)) expect(eloquentLevel(key)).toBe(eloquentOf(key)!.level)
    const hit = Object.keys(ELOQUENTS).find((k) => eloquentLevel(k) >= 7)!
    expect(isEloquent(hit)).toBe(true)
    expect(isEloquent('nope')).toBe(false)
  })

  it('eloquentLine 含文字', () => {
    const key = Object.keys(ELOQUENTS)[0]
    expect(eloquentLine(key)).toContain(eloquentOf(key)!.text)
  })
})
