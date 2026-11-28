import { describe, it, expect } from 'vitest'
import { SELFASSUREDS, selfAssuredOf, selfAssuredLine, selfAssuredLevel, isSelfAssured, selfAssuredIds } from '../shared/social/npcSelfAssured'

describe('NPC 自信', () => {
  it('每人都有自信记录', () => {
    for (const key of Object.keys(SELFASSUREDS)) {
      const v = selfAssuredOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('selfAssuredOf 返回副本，未知给 null', () => {
    const key = Object.keys(SELFASSUREDS)[0]
    const v = selfAssuredOf(key)!
    v.text = '污染'
    expect(selfAssuredOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(selfAssuredOf(bad)).toBeNull()
      expect(selfAssuredLine(bad)).toBe('')
      expect(selfAssuredLevel(bad)).toBe(0)
      expect(isSelfAssured(bad)).toBe(false)
    }
  })

  it('selfAssuredIds 与表键一致', () => {
    expect(selfAssuredIds()).toEqual(Object.keys(SELFASSUREDS))
  })

  it('selfAssuredLevel / isSelfAssured 一致', () => {
    for (const key of Object.keys(SELFASSUREDS)) expect(selfAssuredLevel(key)).toBe(selfAssuredOf(key)!.level)
    const hit = Object.keys(SELFASSUREDS).find((k) => selfAssuredLevel(k) >= 7)!
    expect(isSelfAssured(hit)).toBe(true)
    expect(isSelfAssured('nope')).toBe(false)
  })

  it('selfAssuredLine 含文字', () => {
    const key = Object.keys(SELFASSUREDS)[0]
    expect(selfAssuredLine(key)).toContain(selfAssuredOf(key)!.text)
  })
})
