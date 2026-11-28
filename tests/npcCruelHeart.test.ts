import { describe, it, expect } from 'vitest'
import { CRUELHEARTS, cruelHeartOf, cruelHeartLine, cruelHeartLevel, isCruelHeart, cruelHeartIds } from '../shared/social/npcCruelHeart'

describe('NPC 狠心', () => {
  it('每人都有狠心记录', () => {
    for (const key of Object.keys(CRUELHEARTS)) {
      const v = cruelHeartOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('cruelHeartOf 返回副本，未知给 null', () => {
    const key = Object.keys(CRUELHEARTS)[0]
    const v = cruelHeartOf(key)!
    v.text = '污染'
    expect(cruelHeartOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(cruelHeartOf(bad)).toBeNull()
      expect(cruelHeartLine(bad)).toBe('')
      expect(cruelHeartLevel(bad)).toBe(0)
      expect(isCruelHeart(bad)).toBe(false)
    }
  })

  it('cruelHeartIds 与表键一致', () => {
    expect(cruelHeartIds()).toEqual(Object.keys(CRUELHEARTS))
  })

  it('cruelHeartLevel / isCruelHeart 一致', () => {
    for (const key of Object.keys(CRUELHEARTS)) expect(cruelHeartLevel(key)).toBe(cruelHeartOf(key)!.level)
    const hit = Object.keys(CRUELHEARTS).find((k) => cruelHeartLevel(k) >= 6)!
    expect(isCruelHeart(hit)).toBe(true)
    expect(isCruelHeart('nope')).toBe(false)
  })

  it('cruelHeartLine 含文字', () => {
    const key = Object.keys(CRUELHEARTS)[0]
    expect(cruelHeartLine(key)).toContain(cruelHeartOf(key)!.text)
  })
})
