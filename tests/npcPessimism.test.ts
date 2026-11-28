import { describe, it, expect } from 'vitest'
import { PESSIMISMS, pessimismOf, pessimismLine, pessimismLevel, isPessimistic, pessimismIds } from '../shared/social/npcPessimism'

describe('NPC 悲观', () => {
  it('每人都有悲观记录', () => {
    for (const key of Object.keys(PESSIMISMS)) {
      const v = pessimismOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('pessimismOf 返回副本，未知给 null', () => {
    const key = Object.keys(PESSIMISMS)[0]
    const v = pessimismOf(key)!
    v.text = '污染'
    expect(pessimismOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(pessimismOf(bad)).toBeNull()
      expect(pessimismLine(bad)).toBe('')
      expect(pessimismLevel(bad)).toBe(0)
      expect(isPessimistic(bad)).toBe(false)
    }
  })

  it('pessimismIds 与表键一致', () => {
    expect(pessimismIds()).toEqual(Object.keys(PESSIMISMS))
  })

  it('pessimismLevel / isPessimistic 一致', () => {
    for (const key of Object.keys(PESSIMISMS)) expect(pessimismLevel(key)).toBe(pessimismOf(key)!.level)
    const hit = Object.keys(PESSIMISMS).find((k) => pessimismLevel(k) >= 6)!
    expect(isPessimistic(hit)).toBe(true)
    expect(isPessimistic('nope')).toBe(false)
  })

  it('pessimismLine 含文字', () => {
    const key = Object.keys(PESSIMISMS)[0]
    expect(pessimismLine(key)).toContain(pessimismOf(key)!.text)
  })
})
