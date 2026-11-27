import { describe, it, expect } from 'vitest'
import { EVENTEMPERS, eventemperOf, eventemperLine, eventemperLevel, isEvenTempered, eventemperIds } from '../shared/social/npcEvenTemper'

describe('NPC 温和', () => {
  it('每人都有温和记录', () => {
    for (const key of Object.keys(EVENTEMPERS)) {
      const v = eventemperOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('eventemperOf 返回副本，未知给 null', () => {
    const key = Object.keys(EVENTEMPERS)[0]
    const v = eventemperOf(key)!
    v.text = '污染'
    expect(eventemperOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(eventemperOf(bad)).toBeNull()
      expect(eventemperLine(bad)).toBe('')
      expect(eventemperLevel(bad)).toBe(0)
      expect(isEvenTempered(bad)).toBe(false)
    }
  })

  it('eventemperIds 与表键一致', () => {
    expect(eventemperIds()).toEqual(Object.keys(EVENTEMPERS))
  })

  it('eventemperLevel / isEvenTempered 一致', () => {
    for (const key of Object.keys(EVENTEMPERS)) expect(eventemperLevel(key)).toBe(eventemperOf(key)!.level)
    const hit = Object.keys(EVENTEMPERS).find((k) => eventemperLevel(k) >= 6)!
    expect(isEvenTempered(hit)).toBe(true)
    expect(isEvenTempered('nope')).toBe(false)
  })

  it('eventemperLine 含文字', () => {
    const key = Object.keys(EVENTEMPERS)[0]
    expect(eventemperLine(key)).toContain(eventemperOf(key)!.text)
  })
})
