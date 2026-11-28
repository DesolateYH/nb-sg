import { describe, it, expect } from 'vitest'
import { UNRESTRAINEDS, unrestrainedOf, unrestrainedLine, unrestrainedLevel, isUnrestrained, unrestrainedIds } from '../shared/social/npcUnrestrained'

describe('NPC 放纵', () => {
  it('每人都有放纵记录', () => {
    for (const key of Object.keys(UNRESTRAINEDS)) {
      const v = unrestrainedOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('unrestrainedOf 返回副本，未知给 null', () => {
    const key = Object.keys(UNRESTRAINEDS)[0]
    const v = unrestrainedOf(key)!
    v.text = '污染'
    expect(unrestrainedOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(unrestrainedOf(bad)).toBeNull()
      expect(unrestrainedLine(bad)).toBe('')
      expect(unrestrainedLevel(bad)).toBe(0)
      expect(isUnrestrained(bad)).toBe(false)
    }
  })

  it('unrestrainedIds 与表键一致', () => {
    expect(unrestrainedIds()).toEqual(Object.keys(UNRESTRAINEDS))
  })

  it('unrestrainedLevel / isUnrestrained 一致', () => {
    for (const key of Object.keys(UNRESTRAINEDS)) expect(unrestrainedLevel(key)).toBe(unrestrainedOf(key)!.level)
    const hit = Object.keys(UNRESTRAINEDS).find((k) => unrestrainedLevel(k) >= 6)!
    expect(isUnrestrained(hit)).toBe(true)
    expect(isUnrestrained('nope')).toBe(false)
  })

  it('unrestrainedLine 含文字', () => {
    const key = Object.keys(UNRESTRAINEDS)[0]
    expect(unrestrainedLine(key)).toContain(unrestrainedOf(key)!.text)
  })
})
