import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { ANCHORS, anchorOf, anchorLine, anchorHeight, isRaised, anchorIds } from '../shared/dialogueview/npcDialogueAnchor'

describe('对话锚点', () => {
  it('每人都有锚点偏移', () => {
    for (const p of NPC_PROFILES) {
      const a = anchorOf(p.id)!
      expect(Number.isFinite(a.dx)).toBe(true)
      expect(Number.isInteger(a.height)).toBe(true)
    }
  })

  it('anchorOf 返回副本，未知给 null', () => {
    const a = anchorOf('huolang')!
    a.dx = 999
    expect(anchorOf('huolang')!.dx).not.toBe(999)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(anchorOf(bad)).toBeNull()
      expect(anchorLine(bad)).toBe('')
      expect(anchorHeight(bad)).toBe(0)
      expect(isRaised(bad)).toBe(false)
    }
  })

  it('anchorIds 覆盖全部', () => {
    expect(anchorIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('anchorHeight / isRaised 一致', () => {
    for (const p of NPC_PROFILES) expect(anchorHeight(p.id)).toBe(anchorOf(p.id)!.height)
    const raised = NPC_PROFILES.find((p) => anchorHeight(p.id) > 40)!
    expect(isRaised(raised.id)).toBe(true)
    expect(isRaised('nope')).toBe(false)
  })

  it('anchorLine 含偏移', () => {
    expect(anchorLine('huolang')).toContain(String(anchorOf('huolang')!.height))
  })
})
