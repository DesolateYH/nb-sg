import { describe, it, expect } from 'vitest'
import { FICKLES, fickleOf, fickleLine, fickleLevel, isFickle, fickleIds } from '../shared/social/npcFickle'

describe('NPC 反复无常', () => {
  it('每人都有反复无常记录', () => {
    for (const key of Object.keys(FICKLES)) {
      const v = fickleOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('fickleOf 返回副本，未知给 null', () => {
    const key = Object.keys(FICKLES)[0]
    const v = fickleOf(key)!
    v.text = '污染'
    expect(fickleOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(fickleOf(bad)).toBeNull()
      expect(fickleLine(bad)).toBe('')
      expect(fickleLevel(bad)).toBe(0)
      expect(isFickle(bad)).toBe(false)
    }
  })

  it('fickleIds 与表键一致', () => {
    expect(fickleIds()).toEqual(Object.keys(FICKLES))
  })

  it('fickleLevel / isFickle 一致', () => {
    for (const key of Object.keys(FICKLES)) expect(fickleLevel(key)).toBe(fickleOf(key)!.level)
    const hit = Object.keys(FICKLES).find((k) => fickleLevel(k) >= 6)!
    expect(isFickle(hit)).toBe(true)
    expect(isFickle('nope')).toBe(false)
  })

  it('fickleLine 含文字', () => {
    const key = Object.keys(FICKLES)[0]
    expect(fickleLine(key)).toContain(fickleOf(key)!.text)
  })
})
