import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  INTROS, introOf, introText, introLine, introTargets, introPairs,
} from '../shared/npc/npcIntro'

const ids = NPC_PROFILES.map((p) => p.id)

describe('NPC 引荐信', () => {
  it('引荐双方都是有效 NPC，无自荐', () => {
    expect(INTROS.length).toBeGreaterThan(0)
    for (const e of INTROS) {
      expect(ids).toContain(e.from)
      expect(ids).toContain(e.to)
      expect(e.from).not.toBe(e.to)
      expect(e.text.length).toBeGreaterThan(0)
    }
  })

  it('introOf 双向守门，未知给 null', () => {
    const e = INTROS[0]
    expect(introOf(e.from, e.to)).toEqual(e)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(introOf(bad, e.to)).toBeNull()
      expect(introText(bad, e.to)).toBe('')
      expect(introLine(bad, e.to)).toBe('')
      expect(introTargets(bad)).toEqual([])
    }
    expect(introOf(e.from, e.from)).toBeNull()
  })

  it('introPairs / introTargets 一致', () => {
    expect(introPairs()).toEqual(INTROS.map((e) => [e.from, e.to]))
    expect(introTargets(INTROS[0].from)).toContain(INTROS[0].to)
  })

  it('introText / introLine 含引荐内容', () => {
    const e = INTROS[0]
    expect(introText(e.from, e.to)).toBe(e.text)
    expect(introLine(e.from, e.to)).toContain(e.text)
  })
})
