import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { DIGEST, digestOf, digestLine, digestCount, isDigest, digestIds } from '../shared/rumor/npcGossipDigest'

describe('八卦摘要', () => {
  it('每人都有八卦摘要', () => {
    for (const p of NPC_PROFILES) {
      const d = digestOf(p.id)!
      expect(d.text.length).toBeGreaterThan(0)
      expect(d.reliability).toBeGreaterThanOrEqual(0)
    }
  })

  it('digestOf 返回副本，未知给 null', () => {
    const d = digestOf('huolang')!
    d.text = '污染'
    expect(digestOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(digestOf(bad)).toBeNull()
      expect(digestLine(bad)).toBe('')
      expect(digestCount(bad)).toBe(0)
      expect(isDigest(bad, 'x')).toBe(false)
    }
  })

  it('digestIds 覆盖全部 NPC，digestCount 为 1', () => {
    expect(digestIds()).toEqual(NPC_PROFILES.map((p) => p.id))
    for (const p of NPC_PROFILES) expect(digestCount(p.id)).toBe(1)
  })

  it('isDigest 只认摘要文字', () => {
    for (const p of NPC_PROFILES) expect(isDigest(p.id, digestOf(p.id)!.text)).toBe(true)
    expect(isDigest('huolang', 'nope')).toBe(false)
  })

  it('digestLine 含摘要文字', () => {
    expect(digestLine('huolang')).toContain(digestOf('huolang')!.text)
  })
})
