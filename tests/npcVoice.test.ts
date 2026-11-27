import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  VOICE_STYLES, voiceOf, voiceLine, paceOf, isSoftSpoken, voiceTag,
} from '../shared/npc/npcVoice'

describe('NPC 口吻声线', () => {
  it('每名 NPC 都有声线，字段齐全', () => {
    for (const p of NPC_PROFILES) {
      const v = voiceOf(p.id)!
      expect(v.style.length).toBeGreaterThan(0)
      expect(v.pace).toBeGreaterThan(0)
      expect(typeof v.soft).toBe('boolean')
    }
  })

  it('声线由性格决定：同性格同声线', () => {
    for (const p of NPC_PROFILES) {
      const same = NPC_PROFILES.find((q) => q.temperament === p.temperament)!
      expect(voiceOf(p.id)).toEqual(voiceOf(same.id))
    }
  })

  it('未知 id / 原型链键 / 非字符串给 null 或空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(voiceOf(bad)).toBeNull()
      expect(voiceLine(bad)).toBe('')
      expect(paceOf(bad)).toBe(0)
      expect(isSoftSpoken(bad)).toBe(false)
      expect(voiceTag(bad)).toBe('')
    }
  })

  it('paceOf 与声线的 pace 一致', () => {
    for (const p of NPC_PROFILES) expect(paceOf(p.id)).toBe(voiceOf(p.id)!.pace)
  })

  it('voiceLine 含风格词，未知给空串', () => {
    for (const p of NPC_PROFILES) {
      expect(voiceLine(p.id)).toContain(voiceOf(p.id)!.style)
    }
    expect(voiceLine('nope')).toBe('')
  })

  it('voiceTag 是「风格·快慢」的短标签', () => {
    const tag = voiceTag('huolang')
    expect(tag).toContain(voiceOf('huolang')!.style)
  })
})
