import { describe, it, expect } from 'vitest'
import { POLITENESSES, politenessOf, politenessLine, politenessLevel, isPolite, politenessIds } from '../shared/social/npcPoliteness'

describe('NPC 礼貌', () => {
  it('每人都有礼貌记录', () => {
    for (const key of Object.keys(POLITENESSES)) {
      const v = politenessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('politenessOf 返回副本，未知给 null', () => {
    const key = Object.keys(POLITENESSES)[0]
    const v = politenessOf(key)!
    v.text = '污染'
    expect(politenessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(politenessOf(bad)).toBeNull()
      expect(politenessLine(bad)).toBe('')
      expect(politenessLevel(bad)).toBe(0)
      expect(isPolite(bad)).toBe(false)
    }
  })

  it('politenessIds 与表键一致', () => {
    expect(politenessIds()).toEqual(Object.keys(POLITENESSES))
  })

  it('politenessLevel / isPolite 一致', () => {
    for (const key of Object.keys(POLITENESSES)) expect(politenessLevel(key)).toBe(politenessOf(key)!.level)
    const hit = Object.keys(POLITENESSES).find((k) => politenessLevel(k) >= 7)!
    expect(isPolite(hit)).toBe(true)
    expect(isPolite('nope')).toBe(false)
  })

  it('politenessLine 含文字', () => {
    const key = Object.keys(POLITENESSES)[0]
    expect(politenessLine(key)).toContain(politenessOf(key)!.text)
  })
})
