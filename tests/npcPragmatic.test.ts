import { describe, it, expect } from 'vitest'
import { PRAGMATICS, pragmaticOf, pragmaticLine, pragmaticLevel, isPragmatic, pragmaticIds } from '../shared/social/npcPragmatic'

describe('NPC 务实', () => {
  it('每人都有务实记录', () => {
    for (const key of Object.keys(PRAGMATICS)) {
      const v = pragmaticOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('pragmaticOf 返回副本，未知给 null', () => {
    const key = Object.keys(PRAGMATICS)[0]
    const v = pragmaticOf(key)!
    v.text = '污染'
    expect(pragmaticOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(pragmaticOf(bad)).toBeNull()
      expect(pragmaticLine(bad)).toBe('')
      expect(pragmaticLevel(bad)).toBe(0)
      expect(isPragmatic(bad)).toBe(false)
    }
  })

  it('pragmaticIds 与表键一致', () => {
    expect(pragmaticIds()).toEqual(Object.keys(PRAGMATICS))
  })

  it('pragmaticLevel / isPragmatic 一致', () => {
    for (const key of Object.keys(PRAGMATICS)) expect(pragmaticLevel(key)).toBe(pragmaticOf(key)!.level)
    const hit = Object.keys(PRAGMATICS).find((k) => pragmaticLevel(k) >= 7)!
    expect(isPragmatic(hit)).toBe(true)
    expect(isPragmatic('nope')).toBe(false)
  })

  it('pragmaticLine 含文字', () => {
    const key = Object.keys(PRAGMATICS)[0]
    expect(pragmaticLine(key)).toContain(pragmaticOf(key)!.text)
  })
})
