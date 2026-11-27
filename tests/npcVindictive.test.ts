import { describe, it, expect } from 'vitest'
import { VINDICTIVES, vindictiveOf, vindictiveLine, vindictiveLevel, isVindictive, vindictiveIds } from '../shared/social/npcVindictive'

describe('NPC 报复心', () => {
  it('每人都有报复心记录', () => {
    for (const key of Object.keys(VINDICTIVES)) {
      const v = vindictiveOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('vindictiveOf 返回副本，未知给 null', () => {
    const key = Object.keys(VINDICTIVES)[0]
    const v = vindictiveOf(key)!
    v.text = '污染'
    expect(vindictiveOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(vindictiveOf(bad)).toBeNull()
      expect(vindictiveLine(bad)).toBe('')
      expect(vindictiveLevel(bad)).toBe(0)
      expect(isVindictive(bad)).toBe(false)
    }
  })

  it('vindictiveIds 与表键一致', () => {
    expect(vindictiveIds()).toEqual(Object.keys(VINDICTIVES))
  })

  it('vindictiveLevel / isVindictive 一致', () => {
    for (const key of Object.keys(VINDICTIVES)) expect(vindictiveLevel(key)).toBe(vindictiveOf(key)!.level)
    const hit = Object.keys(VINDICTIVES).find((k) => vindictiveLevel(k) >= 6)!
    expect(isVindictive(hit)).toBe(true)
    expect(isVindictive('nope')).toBe(false)
  })

  it('vindictiveLine 含文字', () => {
    const key = Object.keys(VINDICTIVES)[0]
    expect(vindictiveLine(key)).toContain(vindictiveOf(key)!.text)
  })
})
