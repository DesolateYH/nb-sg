import { describe, it, expect } from 'vitest'
import { ROUGHS, roughOf, roughLine, roughLevel, isRough, roughIds } from '../shared/social/npcRough'

describe('NPC 粗糙', () => {
  it('每人都有粗糙记录', () => {
    for (const key of Object.keys(ROUGHS)) {
      const v = roughOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('roughOf 返回副本，未知给 null', () => {
    const key = Object.keys(ROUGHS)[0]
    const v = roughOf(key)!
    v.text = '污染'
    expect(roughOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(roughOf(bad)).toBeNull()
      expect(roughLine(bad)).toBe('')
      expect(roughLevel(bad)).toBe(0)
      expect(isRough(bad)).toBe(false)
    }
  })

  it('roughIds 与表键一致', () => {
    expect(roughIds()).toEqual(Object.keys(ROUGHS))
  })

  it('roughLevel / isRough 一致', () => {
    for (const key of Object.keys(ROUGHS)) expect(roughLevel(key)).toBe(roughOf(key)!.level)
    const hit = Object.keys(ROUGHS).find((k) => roughLevel(k) >= 6)!
    expect(isRough(hit)).toBe(true)
    expect(isRough('nope')).toBe(false)
  })

  it('roughLine 含文字', () => {
    const key = Object.keys(ROUGHS)[0]
    expect(roughLine(key)).toContain(roughOf(key)!.text)
  })
})
