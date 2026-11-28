import { describe, it, expect } from 'vitest'
import { PITIES, pityOf, pityLine, pityLevel, isPitying, pityIds } from '../shared/social/npcPity'

describe('NPC 怜悯', () => {
  it('每人都有怜悯记录', () => {
    for (const key of Object.keys(PITIES)) {
      const v = pityOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('pityOf 返回副本，未知给 null', () => {
    const key = Object.keys(PITIES)[0]
    const v = pityOf(key)!
    v.text = '污染'
    expect(pityOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(pityOf(bad)).toBeNull()
      expect(pityLine(bad)).toBe('')
      expect(pityLevel(bad)).toBe(0)
      expect(isPitying(bad)).toBe(false)
    }
  })

  it('pityIds 与表键一致', () => {
    expect(pityIds()).toEqual(Object.keys(PITIES))
  })

  it('pityLevel / isPitying 一致', () => {
    for (const key of Object.keys(PITIES)) expect(pityLevel(key)).toBe(pityOf(key)!.level)
    const hit = Object.keys(PITIES).find((k) => pityLevel(k) >= 6)!
    expect(isPitying(hit)).toBe(true)
    expect(isPitying('nope')).toBe(false)
  })

  it('pityLine 含文字', () => {
    const key = Object.keys(PITIES)[0]
    expect(pityLine(key)).toContain(pityOf(key)!.text)
  })
})
