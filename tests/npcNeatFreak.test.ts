import { describe, it, expect } from 'vitest'
import { NEATFREAKS, neatFreakOf, neatFreakLine, neatFreakLevel, isNeatFreak, neatFreakIds } from '../shared/social/npcNeatFreak'

describe('NPC 洁癖', () => {
  it('每人都有洁癖记录', () => {
    for (const key of Object.keys(NEATFREAKS)) {
      const v = neatFreakOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('neatFreakOf 返回副本，未知给 null', () => {
    const key = Object.keys(NEATFREAKS)[0]
    const v = neatFreakOf(key)!
    v.text = '污染'
    expect(neatFreakOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(neatFreakOf(bad)).toBeNull()
      expect(neatFreakLine(bad)).toBe('')
      expect(neatFreakLevel(bad)).toBe(0)
      expect(isNeatFreak(bad)).toBe(false)
    }
  })

  it('neatFreakIds 与表键一致', () => {
    expect(neatFreakIds()).toEqual(Object.keys(NEATFREAKS))
  })

  it('neatFreakLevel / isNeatFreak 一致', () => {
    for (const key of Object.keys(NEATFREAKS)) expect(neatFreakLevel(key)).toBe(neatFreakOf(key)!.level)
    const hit = Object.keys(NEATFREAKS).find((k) => neatFreakLevel(k) >= 7)!
    expect(isNeatFreak(hit)).toBe(true)
    expect(isNeatFreak('nope')).toBe(false)
  })

  it('neatFreakLine 含文字', () => {
    const key = Object.keys(NEATFREAKS)[0]
    expect(neatFreakLine(key)).toContain(neatFreakOf(key)!.text)
  })
})
