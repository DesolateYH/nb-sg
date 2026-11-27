import { describe, it, expect } from 'vitest'
import { AUTHORITIES, authorityOf, authorityLine, authorityLevel, isAuthoritative, authorityIds } from '../shared/social/npcAuthority'

describe('NPC 威严', () => {
  it('每人都有威严记录', () => {
    for (const key of Object.keys(AUTHORITIES)) {
      const v = authorityOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('authorityOf 返回副本，未知给 null', () => {
    const key = Object.keys(AUTHORITIES)[0]
    const v = authorityOf(key)!
    v.text = '污染'
    expect(authorityOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(authorityOf(bad)).toBeNull()
      expect(authorityLine(bad)).toBe('')
      expect(authorityLevel(bad)).toBe(0)
      expect(isAuthoritative(bad)).toBe(false)
    }
  })

  it('authorityIds 与表键一致', () => {
    expect(authorityIds()).toEqual(Object.keys(AUTHORITIES))
  })

  it('authorityLevel / isAuthoritative 一致', () => {
    for (const key of Object.keys(AUTHORITIES)) expect(authorityLevel(key)).toBe(authorityOf(key)!.level)
    const hit = Object.keys(AUTHORITIES).find((k) => authorityLevel(k) >= 7)!
    expect(isAuthoritative(hit)).toBe(true)
    expect(isAuthoritative('nope')).toBe(false)
  })

  it('authorityLine 含文字', () => {
    const key = Object.keys(AUTHORITIES)[0]
    expect(authorityLine(key)).toContain(authorityOf(key)!.text)
  })
})
