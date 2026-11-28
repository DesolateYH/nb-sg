import { describe, it, expect } from 'vitest'
import { CIRCUMSPECTS, circumspectOf, circumspectLine, circumspectLevel, isCircumspect, circumspectIds } from '../shared/social/npcCircumspect'

describe('NPC 谨慎小心', () => {
  it('每人都有谨慎小心记录', () => {
    for (const key of Object.keys(CIRCUMSPECTS)) {
      const v = circumspectOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('circumspectOf 返回副本，未知给 null', () => {
    const key = Object.keys(CIRCUMSPECTS)[0]
    const v = circumspectOf(key)!
    v.text = '污染'
    expect(circumspectOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(circumspectOf(bad)).toBeNull()
      expect(circumspectLine(bad)).toBe('')
      expect(circumspectLevel(bad)).toBe(0)
      expect(isCircumspect(bad)).toBe(false)
    }
  })

  it('circumspectIds 与表键一致', () => {
    expect(circumspectIds()).toEqual(Object.keys(CIRCUMSPECTS))
  })

  it('circumspectLevel / isCircumspect 一致', () => {
    for (const key of Object.keys(CIRCUMSPECTS)) expect(circumspectLevel(key)).toBe(circumspectOf(key)!.level)
    const hit = Object.keys(CIRCUMSPECTS).find((k) => circumspectLevel(k) >= 6)!
    expect(isCircumspect(hit)).toBe(true)
    expect(isCircumspect('nope')).toBe(false)
  })

  it('circumspectLine 含文字', () => {
    const key = Object.keys(CIRCUMSPECTS)[0]
    expect(circumspectLine(key)).toContain(circumspectOf(key)!.text)
  })
})
