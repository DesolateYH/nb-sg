import { describe, it, expect } from 'vitest'
import { TENDERS, tenderOf, tenderLine, tenderLevel, isTender, tenderIds } from '../shared/social/npcTender'

describe('NPC 心软', () => {
  it('每人都有心软记录', () => {
    for (const key of Object.keys(TENDERS)) {
      const v = tenderOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('tenderOf 返回副本，未知给 null', () => {
    const key = Object.keys(TENDERS)[0]
    const v = tenderOf(key)!
    v.text = '污染'
    expect(tenderOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(tenderOf(bad)).toBeNull()
      expect(tenderLine(bad)).toBe('')
      expect(tenderLevel(bad)).toBe(0)
      expect(isTender(bad)).toBe(false)
    }
  })

  it('tenderIds 与表键一致', () => {
    expect(tenderIds()).toEqual(Object.keys(TENDERS))
  })

  it('tenderLevel / isTender 一致', () => {
    for (const key of Object.keys(TENDERS)) expect(tenderLevel(key)).toBe(tenderOf(key)!.level)
    const hit = Object.keys(TENDERS).find((k) => tenderLevel(k) >= 6)!
    expect(isTender(hit)).toBe(true)
    expect(isTender('nope')).toBe(false)
  })

  it('tenderLine 含文字', () => {
    const key = Object.keys(TENDERS)[0]
    expect(tenderLine(key)).toContain(tenderOf(key)!.text)
  })
})
