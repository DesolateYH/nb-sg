import { describe, it, expect } from 'vitest'
import { PERSISTENTS, persistentOf, persistentLine, persistentLevel, isPersistent, persistentIds } from '../shared/social/npcPersistent'

describe('NPC 执着', () => {
  it('每人都有执着记录', () => {
    for (const key of Object.keys(PERSISTENTS)) {
      const v = persistentOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('persistentOf 返回副本，未知给 null', () => {
    const key = Object.keys(PERSISTENTS)[0]
    const v = persistentOf(key)!
    v.text = '污染'
    expect(persistentOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(persistentOf(bad)).toBeNull()
      expect(persistentLine(bad)).toBe('')
      expect(persistentLevel(bad)).toBe(0)
      expect(isPersistent(bad)).toBe(false)
    }
  })

  it('persistentIds 与表键一致', () => {
    expect(persistentIds()).toEqual(Object.keys(PERSISTENTS))
  })

  it('persistentLevel / isPersistent 一致', () => {
    for (const key of Object.keys(PERSISTENTS)) expect(persistentLevel(key)).toBe(persistentOf(key)!.level)
    const hit = Object.keys(PERSISTENTS).find((k) => persistentLevel(k) >= 7)!
    expect(isPersistent(hit)).toBe(true)
    expect(isPersistent('nope')).toBe(false)
  })

  it('persistentLine 含文字', () => {
    const key = Object.keys(PERSISTENTS)[0]
    expect(persistentLine(key)).toContain(persistentOf(key)!.text)
  })
})
