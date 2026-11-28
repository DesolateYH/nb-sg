import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  MOTTOES, mottoOf, mottoLine, isMotto, mottoCount, mottoBySect,
} from '../shared/npc/npcMotto'

describe('NPC 信条', () => {
  it('每人都有信条，由门派派生', () => {
    for (const p of NPC_PROFILES) {
      expect(mottoOf(p.id)).toBe(MOTTOES[p.sect])
      expect(mottoOf(p.id)!.length).toBeGreaterThan(0)
    }
  })

  it('mottoBySect 守门', () => {
    expect(mottoBySect('行商')).toBe(MOTTOES['行商'])
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(mottoBySect(bad)).toBe('')
      expect(mottoOf(bad)).toBe('')
      expect(mottoLine(bad)).toBe('')
      expect(isMotto(bad, 'x')).toBe(false)
      expect(mottoCount(bad)).toBe(0)
    }
  })

  it('isMotto 只认本人信条', () => {
    for (const p of NPC_PROFILES) expect(isMotto(p.id, mottoOf(p.id)!)).toBe(true)
    expect(isMotto('huolang', 'nope')).toBe(false)
  })

  it('mottoCount 为 1，mottoLine 含信条', () => {
    for (const p of NPC_PROFILES) {
      expect(mottoCount(p.id)).toBe(1)
      expect(mottoLine(p.id)).toContain(mottoOf(p.id)!)
    }
  })
})
