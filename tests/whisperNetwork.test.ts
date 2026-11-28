import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  WHISPERS, whisperFrom, canWhisper, whisperPath, whisperLine, whisperTargets,
} from '../shared/rumor/whisperNetwork'

const ids = NPC_PROFILES.map((p) => p.id)

describe('耳语网络', () => {
  it('耳语边都是有效 NPC 对，无自环', () => {
    expect(WHISPERS.length).toBeGreaterThan(0)
    for (const e of WHISPERS) {
      expect(ids).toContain(e.from)
      expect(ids).toContain(e.to)
      expect(e.from).not.toBe(e.to)
      expect(e.minTrust).toBeGreaterThan(0)
    }
  })

  it('whisperFrom 返回副本，未知给空', () => {
    const list = whisperFrom(ids[0])
    expect(list.length).toBeGreaterThanOrEqual(0)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(whisperFrom(bad)).toEqual([])
      expect(whisperLine(bad)).toBe('')
      expect(whisperTargets(bad)).toEqual([])
      expect(canWhisper(bad, ids[0], 100)).toBe(false)
      expect(whisperPath(bad, ids[0], 100)).toEqual([])
    }
  })

  it('canWhisper 需信任够且有边', () => {
    const e = WHISPERS[0]
    expect(canWhisper(e.from, e.to, e.minTrust)).toBe(true)
    expect(canWhisper(e.from, e.to, e.minTrust - 1)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(canWhisper(e.from, e.to, bad)).toBe(false)
    }
  })

  it('whisperTargets 列可信的传话对象', () => {
    const e = WHISPERS[0]
    expect(whisperTargets(e.from, e.minTrust)).toContain(e.to)
    expect(whisperTargets(e.from, 0)).not.toContain(e.to)
  })

  it('whisperPath 给出可达路径，whisperLine 含对象', () => {
    const e = WHISPERS[0]
    expect(whisperPath(e.from, e.to, 100)).toContain(e.from)
    expect(whisperPath(e.from, e.to, 100)).toContain(e.to)
    expect(whisperLine(e.from, 100).length).toBeGreaterThan(0)
  })
})
