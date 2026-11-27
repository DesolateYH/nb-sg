import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { POSES, poseOf, poseLine, poseFlair, isFlamboyant, poseIds } from '../shared/npc/npcSignaturePose'

describe('NPC 招牌姿势', () => {
  it('每人都有招牌姿势', () => {
    for (const p of NPC_PROFILES) {
      const v = poseOf(p.id)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.flair).toBeGreaterThanOrEqual(0)
    }
  })

  it('poseOf 返回副本，未知给 null', () => {
    const v = poseOf('huolang')!
    v.text = '污染'
    expect(poseOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(poseOf(bad)).toBeNull()
      expect(poseLine(bad)).toBe('')
      expect(poseFlair(bad)).toBe(0)
      expect(isFlamboyant(bad)).toBe(false)
    }
  })

  it('poseIds 覆盖全部', () => {
    expect(poseIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('poseFlair / isFlamboyant 一致', () => {
    for (const p of NPC_PROFILES) expect(poseFlair(p.id)).toBe(poseOf(p.id)!.flair)
    const flashy = NPC_PROFILES.find((p) => poseFlair(p.id) >= 5)!
    expect(isFlamboyant(flashy.id)).toBe(true)
    expect(isFlamboyant('nope')).toBe(false)
  })

  it('poseLine 含姿势文字', () => {
    expect(poseLine('huolang')).toContain(poseOf('huolang')!.text)
  })
})
