import { describe, it, expect } from 'vitest'
import { CONTENTEDNESSES, contentednessOf, contentednessLine, contentednessLevel, isContentType, contentednessIds } from '../shared/social/npcContentedness'

describe('NPC 满足感', () => {
  it('每人都有满足感记录', () => {
    for (const key of Object.keys(CONTENTEDNESSES)) {
      const v = contentednessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('contentednessOf 返回副本，未知给 null', () => {
    const key = Object.keys(CONTENTEDNESSES)[0]
    const v = contentednessOf(key)!
    v.text = '污染'
    expect(contentednessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(contentednessOf(bad)).toBeNull()
      expect(contentednessLine(bad)).toBe('')
      expect(contentednessLevel(bad)).toBe(0)
      expect(isContentType(bad)).toBe(false)
    }
  })

  it('contentednessIds 与表键一致', () => {
    expect(contentednessIds()).toEqual(Object.keys(CONTENTEDNESSES))
  })

  it('contentednessLevel / isContentType 一致', () => {
    for (const key of Object.keys(CONTENTEDNESSES)) expect(contentednessLevel(key)).toBe(contentednessOf(key)!.level)
    const hit = Object.keys(CONTENTEDNESSES).find((k) => contentednessLevel(k) >= 7)!
    expect(isContentType(hit)).toBe(true)
    expect(isContentType('nope')).toBe(false)
  })

  it('contentednessLine 含文字', () => {
    const key = Object.keys(CONTENTEDNESSES)[0]
    expect(contentednessLine(key)).toContain(contentednessOf(key)!.text)
  })
})
