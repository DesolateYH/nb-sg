import { describe, it, expect } from 'vitest'
import { SELFISHES, selfishOf, selfishLine, selfishLevel, isSelfish, selfishIds } from '../shared/social/npcSelfish'

describe('NPC 自私', () => {
  it('每人都有自私记录', () => {
    for (const key of Object.keys(SELFISHES)) {
      const v = selfishOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('selfishOf 返回副本，未知给 null', () => {
    const key = Object.keys(SELFISHES)[0]
    const v = selfishOf(key)!
    v.text = '污染'
    expect(selfishOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(selfishOf(bad)).toBeNull()
      expect(selfishLine(bad)).toBe('')
      expect(selfishLevel(bad)).toBe(0)
      expect(isSelfish(bad)).toBe(false)
    }
  })

  it('selfishIds 与表键一致', () => {
    expect(selfishIds()).toEqual(Object.keys(SELFISHES))
  })

  it('selfishLevel / isSelfish 一致', () => {
    for (const key of Object.keys(SELFISHES)) expect(selfishLevel(key)).toBe(selfishOf(key)!.level)
    const hit = Object.keys(SELFISHES).find((k) => selfishLevel(k) >= 6)!
    expect(isSelfish(hit)).toBe(true)
    expect(isSelfish('nope')).toBe(false)
  })

  it('selfishLine 含文字', () => {
    const key = Object.keys(SELFISHES)[0]
    expect(selfishLine(key)).toContain(selfishOf(key)!.text)
  })
})
