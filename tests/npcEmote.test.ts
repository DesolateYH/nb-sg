import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { EMOTES, emoteOf, emoteLine, isSmiling, emoteMoods } from '../shared/dialogueview/npcEmote'

describe('NPC 表情', () => {
  it('每人都有表情表', () => {
    for (const p of NPC_PROFILES) {
      for (const m of emoteMoods(p.id)) expect(emoteOf(p.id, m).length).toBeGreaterThan(0)
    }
  })

  it('emoteOf 双向守门', () => {
    expect(emoteOf('huolang', emoteMoods('huolang')[0]).length).toBeGreaterThan(0)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(emoteOf(bad, 'calm')).toBe('')
      expect(emoteLine(bad, 'calm')).toBe('')
      expect(isSmiling(bad, 'calm')).toBe(false)
      expect(emoteMoods(bad)).toEqual([])
    }
    expect(emoteOf('huolang', 'nope')).toBe('')
  })

  it('emoteMoods 含平静与高兴', () => {
    expect(emoteMoods('huolang')).toContain('calm')
    expect(emoteMoods('huolang')).toContain('happy')
    expect(Object.keys(EMOTES).length).toBe(NPC_PROFILES.length)
  })

  it('isSmiling 只认笑的档', () => {
    expect(isSmiling('huolang', 'happy')).toBe(true)
    expect(isSmiling('huolang', 'calm')).toBe(false)
  })

  it('emoteLine 含表情文字', () => {
    expect(emoteLine('huolang', 'happy')).toContain(emoteOf('huolang', 'happy'))
  })
})
