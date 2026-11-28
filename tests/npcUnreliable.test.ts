import { describe, it, expect } from 'vitest'
import { UNRELIABLES, unreliableOf, unreliableLine, unreliableLevel, isUnreliable, unreliableIds } from '../shared/social/npcUnreliable'

describe('NPC 不靠谱', () => {
  it('每人都有不靠谱记录', () => {
    for (const key of Object.keys(UNRELIABLES)) {
      const v = unreliableOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('unreliableOf 返回副本，未知给 null', () => {
    const key = Object.keys(UNRELIABLES)[0]
    const v = unreliableOf(key)!
    v.text = '污染'
    expect(unreliableOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(unreliableOf(bad)).toBeNull()
      expect(unreliableLine(bad)).toBe('')
      expect(unreliableLevel(bad)).toBe(0)
      expect(isUnreliable(bad)).toBe(false)
    }
  })

  it('unreliableIds 与表键一致', () => {
    expect(unreliableIds()).toEqual(Object.keys(UNRELIABLES))
  })

  it('unreliableLevel / isUnreliable 一致', () => {
    for (const key of Object.keys(UNRELIABLES)) expect(unreliableLevel(key)).toBe(unreliableOf(key)!.level)
    const hit = Object.keys(UNRELIABLES).find((k) => unreliableLevel(k) >= 6)!
    expect(isUnreliable(hit)).toBe(true)
    expect(isUnreliable('nope')).toBe(false)
  })

  it('unreliableLine 含文字', () => {
    const key = Object.keys(UNRELIABLES)[0]
    expect(unreliableLine(key)).toContain(unreliableOf(key)!.text)
  })
})
