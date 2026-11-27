import { describe, it, expect } from 'vitest'
import { OBSERVANTS, observantOf, observantLine, observantLevel, isObservant, observantIds } from '../shared/social/npcObservant'

describe('NPC 细心', () => {
  it('每人都有细心记录', () => {
    for (const key of Object.keys(OBSERVANTS)) {
      const v = observantOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('observantOf 返回副本，未知给 null', () => {
    const key = Object.keys(OBSERVANTS)[0]
    const v = observantOf(key)!
    v.text = '污染'
    expect(observantOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(observantOf(bad)).toBeNull()
      expect(observantLine(bad)).toBe('')
      expect(observantLevel(bad)).toBe(0)
      expect(isObservant(bad)).toBe(false)
    }
  })

  it('observantIds 与表键一致', () => {
    expect(observantIds()).toEqual(Object.keys(OBSERVANTS))
  })

  it('observantLevel / isObservant 一致', () => {
    for (const key of Object.keys(OBSERVANTS)) expect(observantLevel(key)).toBe(observantOf(key)!.level)
    const hit = Object.keys(OBSERVANTS).find((k) => observantLevel(k) >= 7)!
    expect(isObservant(hit)).toBe(true)
    expect(isObservant('nope')).toBe(false)
  })

  it('observantLine 含文字', () => {
    const key = Object.keys(OBSERVANTS)[0]
    expect(observantLine(key)).toContain(observantOf(key)!.text)
  })
})
