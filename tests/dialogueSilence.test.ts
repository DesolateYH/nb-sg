import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  SILENCES, silenceOf, silenceTicks, silenceLine, isSilent, silenceTopics,
} from '../shared/dialogueview/dialogueSilence'

describe('沉默停顿', () => {
  it('每人都有沉默词条', () => {
    for (const p of NPC_PROFILES) {
      expect(Object.keys(SILENCES[p.id]).length).toBeGreaterThan(0)
      for (const t of Object.values(SILENCES[p.id])) expect(t.ticks).toBeGreaterThan(0)
    }
  })

  it('silenceOf 按话题取，未知给 null', () => {
    const topic = silenceTopics('huolang')[0]
    expect(silenceOf('huolang', topic)).toEqual(SILENCES.huolang[topic])
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(silenceOf(bad, topic)).toBeNull()
      expect(silenceTicks(bad, topic)).toBe(0)
      expect(silenceLine(bad, topic)).toBe('')
      expect(isSilent(bad, topic)).toBe(false)
      expect(silenceTopics(bad)).toEqual([])
    }
    expect(silenceOf('huolang', 'nope')).toBeNull()
  })

  it('silenceTicks 与词条一致', () => {
    for (const p of NPC_PROFILES) {
      for (const t of silenceTopics(p.id)) {
        expect(silenceTicks(p.id, t)).toBe(SILENCES[p.id][t].ticks)
      }
    }
  })

  it('isSilent 与 silenceOf 一致', () => {
    const topic = silenceTopics('huolang')[0]
    expect(isSilent('huolang', topic)).toBe(true)
    expect(isSilent('huolang', 'nope')).toBe(false)
  })

  it('silenceLine 含停顿文字', () => {
    const topic = silenceTopics('huolang')[0]
    expect(silenceLine('huolang', topic)).toContain(SILENCES.huolang[topic].text)
  })
})
