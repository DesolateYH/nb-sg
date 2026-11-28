import { describe, it, expect } from 'vitest'
import { RESENTMENTS, resentmentOf, resentmentLine, resentmentLevel, isResentful, resentmentIds } from '../shared/social/npcResentment'

describe('NPC 怨恨', () => {
  it('每人都有怨恨记录', () => {
    for (const key of Object.keys(RESENTMENTS)) {
      const v = resentmentOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('resentmentOf 返回副本，未知给 null', () => {
    const key = Object.keys(RESENTMENTS)[0]
    const v = resentmentOf(key)!
    v.text = '污染'
    expect(resentmentOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(resentmentOf(bad)).toBeNull()
      expect(resentmentLine(bad)).toBe('')
      expect(resentmentLevel(bad)).toBe(0)
      expect(isResentful(bad)).toBe(false)
    }
  })

  it('resentmentIds 与表键一致', () => {
    expect(resentmentIds()).toEqual(Object.keys(RESENTMENTS))
  })

  it('resentmentLevel / isResentful 一致', () => {
    for (const key of Object.keys(RESENTMENTS)) expect(resentmentLevel(key)).toBe(resentmentOf(key)!.level)
    const hit = Object.keys(RESENTMENTS).find((k) => resentmentLevel(k) >= 7)!
    expect(isResentful(hit)).toBe(true)
    expect(isResentful('nope')).toBe(false)
  })

  it('resentmentLine 含文字', () => {
    const key = Object.keys(RESENTMENTS)[0]
    expect(resentmentLine(key)).toContain(resentmentOf(key)!.text)
  })
})
