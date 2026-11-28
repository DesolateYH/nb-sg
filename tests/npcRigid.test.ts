import { describe, it, expect } from 'vitest'
import { RIGIDS, rigidOf, rigidLine, rigidLevel, isRigid, rigidIds } from '../shared/social/npcRigid'

describe('NPC 死板', () => {
  it('每人都有死板记录', () => {
    for (const key of Object.keys(RIGIDS)) {
      const v = rigidOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('rigidOf 返回副本，未知给 null', () => {
    const key = Object.keys(RIGIDS)[0]
    const v = rigidOf(key)!
    v.text = '污染'
    expect(rigidOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(rigidOf(bad)).toBeNull()
      expect(rigidLine(bad)).toBe('')
      expect(rigidLevel(bad)).toBe(0)
      expect(isRigid(bad)).toBe(false)
    }
  })

  it('rigidIds 与表键一致', () => {
    expect(rigidIds()).toEqual(Object.keys(RIGIDS))
  })

  it('rigidLevel / isRigid 一致', () => {
    for (const key of Object.keys(RIGIDS)) expect(rigidLevel(key)).toBe(rigidOf(key)!.level)
    const hit = Object.keys(RIGIDS).find((k) => rigidLevel(k) >= 6)!
    expect(isRigid(hit)).toBe(true)
    expect(isRigid('nope')).toBe(false)
  })

  it('rigidLine 含文字', () => {
    const key = Object.keys(RIGIDS)[0]
    expect(rigidLine(key)).toContain(rigidOf(key)!.text)
  })
})
