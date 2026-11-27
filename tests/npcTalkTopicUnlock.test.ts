import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { UNLOCKS, unlockOf, isUnlocked, unlockLine, unlockTopics, unlockCount } from '../shared/social/npcTalkTopicUnlock'

describe('话题解锁', () => {
  it('每人都有话题解锁表', () => {
    for (const p of NPC_PROFILES) {
      expect(unlockTopics(p.id).length).toBeGreaterThan(0)
      for (const t of unlockTopics(p.id)) expect(unlockOf(p.id, t)!.minTrust).toBeGreaterThan(0)
    }
  })

  it('unlockOf 双向守门，未知给 null', () => {
    const t = unlockTopics('huolang')[0]
    expect(unlockOf('huolang', t)).toEqual(UNLOCKS.huolang[t])
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(unlockOf(bad, t)).toBeNull()
      expect(isUnlocked(bad, t, 100)).toBe(false)
      expect(unlockLine(bad, t)).toBe('')
      expect(unlockCount(bad)).toBe(0)
    }
    expect(unlockOf('huolang', 'nope')).toBeNull()
  })

  it('isUnlocked 信任够才开', () => {
    const t = unlockTopics('huolang')[0]
    const min = UNLOCKS.huolang[t].minTrust
    expect(isUnlocked('huolang', t, min)).toBe(true)
    expect(isUnlocked('huolang', t, min - 1)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(isUnlocked('huolang', t, bad)).toBe(false)
    }
  })

  it('unlockTopics / unlockCount 一致', () => {
    for (const p of NPC_PROFILES) expect(unlockCount(p.id)).toBe(unlockTopics(p.id).length)
  })

  it('unlockLine 含话题名', () => {
    const t = unlockTopics('huolang')[0]
    expect(unlockLine('huolang', t)).toContain(t)
  })
})
