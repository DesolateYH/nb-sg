import { describe, it, expect } from 'vitest'
import { FORMALS, formalOf, formalLine, formalLevel, isFormalType, formalIds } from '../shared/social/npcFormal'

describe('NPC 拘谨', () => {
  it('每人都有拘谨记录', () => {
    for (const key of Object.keys(FORMALS)) {
      const v = formalOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('formalOf 返回副本，未知给 null', () => {
    const key = Object.keys(FORMALS)[0]
    const v = formalOf(key)!
    v.text = '污染'
    expect(formalOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(formalOf(bad)).toBeNull()
      expect(formalLine(bad)).toBe('')
      expect(formalLevel(bad)).toBe(0)
      expect(isFormalType(bad)).toBe(false)
    }
  })

  it('formalIds 与表键一致', () => {
    expect(formalIds()).toEqual(Object.keys(FORMALS))
  })

  it('formalLevel / isFormalType 一致', () => {
    for (const key of Object.keys(FORMALS)) expect(formalLevel(key)).toBe(formalOf(key)!.level)
    const hit = Object.keys(FORMALS).find((k) => formalLevel(k) >= 6)!
    expect(isFormalType(hit)).toBe(true)
    expect(isFormalType('nope')).toBe(false)
  })

  it('formalLine 含文字', () => {
    const key = Object.keys(FORMALS)[0]
    expect(formalLine(key)).toContain(formalOf(key)!.text)
  })
})
