import { describe, it, expect } from 'vitest'
import { METICULOUSCARES, meticulousCareOf, meticulousCareLine, meticulousCareLevel, isMeticulousCare, meticulousCareIds } from '../shared/social/npcMeticulousCare'

describe('NPC 精细', () => {
  it('每人都有精细记录', () => {
    for (const key of Object.keys(METICULOUSCARES)) {
      const v = meticulousCareOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('meticulousCareOf 返回副本，未知给 null', () => {
    const key = Object.keys(METICULOUSCARES)[0]
    const v = meticulousCareOf(key)!
    v.text = '污染'
    expect(meticulousCareOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(meticulousCareOf(bad)).toBeNull()
      expect(meticulousCareLine(bad)).toBe('')
      expect(meticulousCareLevel(bad)).toBe(0)
      expect(isMeticulousCare(bad)).toBe(false)
    }
  })

  it('meticulousCareIds 与表键一致', () => {
    expect(meticulousCareIds()).toEqual(Object.keys(METICULOUSCARES))
  })

  it('meticulousCareLevel / isMeticulousCare 一致', () => {
    for (const key of Object.keys(METICULOUSCARES)) expect(meticulousCareLevel(key)).toBe(meticulousCareOf(key)!.level)
    const hit = Object.keys(METICULOUSCARES).find((k) => meticulousCareLevel(k) >= 7)!
    expect(isMeticulousCare(hit)).toBe(true)
    expect(isMeticulousCare('nope')).toBe(false)
  })

  it('meticulousCareLine 含文字', () => {
    const key = Object.keys(METICULOUSCARES)[0]
    expect(meticulousCareLine(key)).toContain(meticulousCareOf(key)!.text)
  })
})
