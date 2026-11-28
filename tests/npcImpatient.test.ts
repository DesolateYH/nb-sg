import { describe, it, expect } from 'vitest'
import { IMPATIENTS, impatientOf, impatientLine, impatientLevel, isImpatient, impatientIds } from '../shared/social/npcImpatient'

describe('NPC 不耐烦', () => {
  it('每人都有不耐烦记录', () => {
    for (const key of Object.keys(IMPATIENTS)) {
      const v = impatientOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('impatientOf 返回副本，未知给 null', () => {
    const key = Object.keys(IMPATIENTS)[0]
    const v = impatientOf(key)!
    v.text = '污染'
    expect(impatientOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(impatientOf(bad)).toBeNull()
      expect(impatientLine(bad)).toBe('')
      expect(impatientLevel(bad)).toBe(0)
      expect(isImpatient(bad)).toBe(false)
    }
  })

  it('impatientIds 与表键一致', () => {
    expect(impatientIds()).toEqual(Object.keys(IMPATIENTS))
  })

  it('impatientLevel / isImpatient 一致', () => {
    for (const key of Object.keys(IMPATIENTS)) expect(impatientLevel(key)).toBe(impatientOf(key)!.level)
    const hit = Object.keys(IMPATIENTS).find((k) => impatientLevel(k) >= 6)!
    expect(isImpatient(hit)).toBe(true)
    expect(isImpatient('nope')).toBe(false)
  })

  it('impatientLine 含文字', () => {
    const key = Object.keys(IMPATIENTS)[0]
    expect(impatientLine(key)).toContain(impatientOf(key)!.text)
  })
})
