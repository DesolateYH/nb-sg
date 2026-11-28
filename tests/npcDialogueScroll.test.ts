import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { SCROLLS, scrollOf, scrollLine, scrollSpeed, isSlow, scrollIds } from '../shared/dialogueview/npcDialogueScroll'

describe('对话滚动', () => {
  it('每人都有滚动速度', () => {
    for (const p of NPC_PROFILES) {
      const s = scrollOf(p.id)!
      expect(s.text.length).toBeGreaterThan(0)
      expect(s.speed).toBeGreaterThan(0)
    }
  })

  it('scrollOf 返回副本，未知给 null', () => {
    const s = scrollOf('huolang')!
    s.text = '污染'
    expect(scrollOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(scrollOf(bad)).toBeNull()
      expect(scrollLine(bad)).toBe('')
      expect(scrollSpeed(bad)).toBe(0)
      expect(isSlow(bad)).toBe(false)
    }
  })

  it('scrollIds 覆盖全部', () => {
    expect(scrollIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('scrollSpeed / isSlow 一致', () => {
    for (const p of NPC_PROFILES) expect(scrollSpeed(p.id)).toBe(scrollOf(p.id)!.speed)
    const slow = NPC_PROFILES.find((p) => scrollSpeed(p.id) <= 20)!
    expect(isSlow(slow.id)).toBe(true)
    expect(isSlow('nope')).toBe(false)
  })

  it('scrollLine 含文字', () => {
    expect(scrollLine('huolang')).toContain(scrollOf('huolang')!.text)
  })
})
