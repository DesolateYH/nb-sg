import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { RESPECTS, respectOf, respectLine, respectLevel, isDeepRespect, respectIds } from '../shared/social/npcRespect'

describe('NPC 敬重', () => {
  it('每人都有敬重表现', () => {
    for (const p of NPC_PROFILES) {
      const r = respectOf(p.id)!
      expect(r.text.length).toBeGreaterThan(0)
      expect(r.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('respectOf 返回副本，未知给 null', () => {
    const r = respectOf('huolang')!
    r.text = '污染'
    expect(respectOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(respectOf(bad)).toBeNull()
      expect(respectLine(bad)).toBe('')
      expect(respectLevel(bad)).toBe(0)
      expect(isDeepRespect(bad)).toBe(false)
    }
  })

  it('respectIds 覆盖全部', () => {
    expect(respectIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('respectLevel / isDeepRespect 一致', () => {
    for (const p of NPC_PROFILES) expect(respectLevel(p.id)).toBe(respectOf(p.id)!.level)
    const deep = NPC_PROFILES.find((p) => respectLevel(p.id) >= 7)!
    expect(isDeepRespect(deep.id)).toBe(true)
    expect(isDeepRespect('nope')).toBe(false)
  })

  it('respectLine 含敬重文字', () => {
    expect(respectLine('huolang')).toContain(respectOf('huolang')!.text)
  })
})
