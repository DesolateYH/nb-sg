import { describe, it, expect } from 'vitest'
import { SOLEMNITIES, solemnityOf, solemnityLine, solemnityLevel, isSolemnType, solemnityIds } from '../shared/social/npcSolemnity'

describe('NPC 严肃', () => {
  it('每人都有严肃记录', () => {
    for (const key of Object.keys(SOLEMNITIES)) {
      const v = solemnityOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('solemnityOf 返回副本，未知给 null', () => {
    const key = Object.keys(SOLEMNITIES)[0]
    const v = solemnityOf(key)!
    v.text = '污染'
    expect(solemnityOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(solemnityOf(bad)).toBeNull()
      expect(solemnityLine(bad)).toBe('')
      expect(solemnityLevel(bad)).toBe(0)
      expect(isSolemnType(bad)).toBe(false)
    }
  })

  it('solemnityIds 与表键一致', () => {
    expect(solemnityIds()).toEqual(Object.keys(SOLEMNITIES))
  })

  it('solemnityLevel / isSolemnType 一致', () => {
    for (const key of Object.keys(SOLEMNITIES)) expect(solemnityLevel(key)).toBe(solemnityOf(key)!.level)
    const hit = Object.keys(SOLEMNITIES).find((k) => solemnityLevel(k) >= 7)!
    expect(isSolemnType(hit)).toBe(true)
    expect(isSolemnType('nope')).toBe(false)
  })

  it('solemnityLine 含文字', () => {
    const key = Object.keys(SOLEMNITIES)[0]
    expect(solemnityLine(key)).toContain(solemnityOf(key)!.text)
  })
})
