import { describe, it, expect } from 'vitest'
import { TEMPERS, temperOf, temperLine, temperLevel, isHotTempered, temperIds } from '../shared/social/npcTemper'

describe('NPC 火爆脾气', () => {
  it('每人都有火爆脾气记录', () => {
    for (const key of Object.keys(TEMPERS)) {
      const v = temperOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('temperOf 返回副本，未知给 null', () => {
    const key = Object.keys(TEMPERS)[0]
    const v = temperOf(key)!
    v.text = '污染'
    expect(temperOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(temperOf(bad)).toBeNull()
      expect(temperLine(bad)).toBe('')
      expect(temperLevel(bad)).toBe(0)
      expect(isHotTempered(bad)).toBe(false)
    }
  })

  it('temperIds 与表键一致', () => {
    expect(temperIds()).toEqual(Object.keys(TEMPERS))
  })

  it('temperLevel / isHotTempered 一致', () => {
    for (const key of Object.keys(TEMPERS)) expect(temperLevel(key)).toBe(temperOf(key)!.level)
    const hit = Object.keys(TEMPERS).find((k) => temperLevel(k) >= 7)!
    expect(isHotTempered(hit)).toBe(true)
    expect(isHotTempered('nope')).toBe(false)
  })

  it('temperLine 含文字', () => {
    const key = Object.keys(TEMPERS)[0]
    expect(temperLine(key)).toContain(temperOf(key)!.text)
  })
})
