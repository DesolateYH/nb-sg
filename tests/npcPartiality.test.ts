import { describe, it, expect } from 'vitest'
import { PARTIALITIES, partialityOf, partialityLine, partialityLevel, isPartial, partialityIds } from '../shared/social/npcPartiality'

describe('NPC 偏心', () => {
  it('每人都有偏心记录', () => {
    for (const key of Object.keys(PARTIALITIES)) {
      const v = partialityOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('partialityOf 返回副本，未知给 null', () => {
    const key = Object.keys(PARTIALITIES)[0]
    const v = partialityOf(key)!
    v.text = '污染'
    expect(partialityOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(partialityOf(bad)).toBeNull()
      expect(partialityLine(bad)).toBe('')
      expect(partialityLevel(bad)).toBe(0)
      expect(isPartial(bad)).toBe(false)
    }
  })

  it('partialityIds 与表键一致', () => {
    expect(partialityIds()).toEqual(Object.keys(PARTIALITIES))
  })

  it('partialityLevel / isPartial 一致', () => {
    for (const key of Object.keys(PARTIALITIES)) expect(partialityLevel(key)).toBe(partialityOf(key)!.level)
    const hit = Object.keys(PARTIALITIES).find((k) => partialityLevel(k) >= 6)!
    expect(isPartial(hit)).toBe(true)
    expect(isPartial('nope')).toBe(false)
  })

  it('partialityLine 含文字', () => {
    const key = Object.keys(PARTIALITIES)[0]
    expect(partialityLine(key)).toContain(partialityOf(key)!.text)
  })
})
