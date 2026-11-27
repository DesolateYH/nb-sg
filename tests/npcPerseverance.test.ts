import { describe, it, expect } from 'vitest'
import { PERSEVERANCES, perseveranceOf, perseveranceLine, perseveranceLevel, isPerseverant, perseveranceIds } from '../shared/social/npcPerseverance'

describe('NPC 毅力', () => {
  it('每人都有毅力记录', () => {
    for (const key of Object.keys(PERSEVERANCES)) {
      const v = perseveranceOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('perseveranceOf 返回副本，未知给 null', () => {
    const key = Object.keys(PERSEVERANCES)[0]
    const v = perseveranceOf(key)!
    v.text = '污染'
    expect(perseveranceOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(perseveranceOf(bad)).toBeNull()
      expect(perseveranceLine(bad)).toBe('')
      expect(perseveranceLevel(bad)).toBe(0)
      expect(isPerseverant(bad)).toBe(false)
    }
  })

  it('perseveranceIds 与表键一致', () => {
    expect(perseveranceIds()).toEqual(Object.keys(PERSEVERANCES))
  })

  it('perseveranceLevel / isPerseverant 一致', () => {
    for (const key of Object.keys(PERSEVERANCES)) expect(perseveranceLevel(key)).toBe(perseveranceOf(key)!.level)
    const hit = Object.keys(PERSEVERANCES).find((k) => perseveranceLevel(k) >= 7)!
    expect(isPerseverant(hit)).toBe(true)
    expect(isPerseverant('nope')).toBe(false)
  })

  it('perseveranceLine 含文字', () => {
    const key = Object.keys(PERSEVERANCES)[0]
    expect(perseveranceLine(key)).toContain(perseveranceOf(key)!.text)
  })
})
