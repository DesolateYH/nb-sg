import { describe, it, expect } from 'vitest'
import { SOBERS, soberOf, soberLine, soberLevel, isSober, soberIds } from '../shared/social/npcSober'

describe('NPC 正经', () => {
  it('每人都有正经记录', () => {
    for (const key of Object.keys(SOBERS)) {
      const v = soberOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('soberOf 返回副本，未知给 null', () => {
    const key = Object.keys(SOBERS)[0]
    const v = soberOf(key)!
    v.text = '污染'
    expect(soberOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(soberOf(bad)).toBeNull()
      expect(soberLine(bad)).toBe('')
      expect(soberLevel(bad)).toBe(0)
      expect(isSober(bad)).toBe(false)
    }
  })

  it('soberIds 与表键一致', () => {
    expect(soberIds()).toEqual(Object.keys(SOBERS))
  })

  it('soberLevel / isSober 一致', () => {
    for (const key of Object.keys(SOBERS)) expect(soberLevel(key)).toBe(soberOf(key)!.level)
    const hit = Object.keys(SOBERS).find((k) => soberLevel(k) >= 6)!
    expect(isSober(hit)).toBe(true)
    expect(isSober('nope')).toBe(false)
  })

  it('soberLine 含文字', () => {
    const key = Object.keys(SOBERS)[0]
    expect(soberLine(key)).toContain(soberOf(key)!.text)
  })
})
