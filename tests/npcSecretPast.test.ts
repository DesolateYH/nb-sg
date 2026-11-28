import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  SECRETS, secretOf, secretAt, secretLine, secretCount, revealedSecrets,
} from '../shared/npc/npcSecretPast'

describe('NPC 隐秘过往', () => {
  it('每人有两段隐秘，按信任阶段解锁', () => {
    for (const p of NPC_PROFILES) {
      expect(SECRETS[p.id].length).toBe(2)
      for (const s of SECRETS[p.id]) {
        expect(s.text.length).toBeGreaterThan(0)
        expect(s.minTrust).toBeGreaterThan(0)
      }
    }
  })

  it('secretAt 取指定段，越界 / 坏索引给 null', () => {
    for (const p of NPC_PROFILES) {
      expect(secretAt(p.id, 0)).toEqual(SECRETS[p.id][0])
      expect(secretAt(p.id, -1)).toBeNull()
      expect(secretAt(p.id, 2)).toBeNull()
      expect(secretAt(p.id, 1.5)).toBeNull()
      expect(secretAt(p.id, NaN)).toBeNull()
    }
    expect(secretAt('nope', 0)).toBeNull()
    expect(secretAt('toString', 0)).toBeNull()
    expect(secretAt(42, 0)).toBeNull()
  })

  it('secretOf 返回副本', () => {
    const list = secretOf('huolang')
    list[0].text = '污染'
    expect(secretOf('huolang')[0].text).not.toBe('污染')
    expect(secretOf('nope')).toEqual([])
  })

  it('revealedSecrets 只列信任够的段', () => {
    expect(revealedSecrets('huolang', 0).length).toBe(0)
    expect(revealedSecrets('huolang', 100).length).toBe(2)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(revealedSecrets('huolang', bad)).toEqual([])
    }
    expect(revealedSecrets('nope', 100)).toEqual([])
  })

  it('secretCount / secretLine 守门', () => {
    for (const p of NPC_PROFILES) {
      expect(secretCount(p.id)).toBe(2)
      expect(secretLine(p.id, 100)).toContain(SECRETS[p.id][0].text)
    }
    expect(secretCount('nope')).toBe(0)
    expect(secretLine('nope', 100)).toBe('')
  })
})
