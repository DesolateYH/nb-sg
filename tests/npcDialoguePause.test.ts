import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { PAUSES, pauseOf, pauseLine, pauseTicks, isLongPause, pauseIds } from '../shared/dialogueview/npcDialoguePause'

describe('对话停顿', () => {
  it('每人都有停顿时长', () => {
    for (const p of NPC_PROFILES) {
      const v = pauseOf(p.id)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.ticks).toBeGreaterThanOrEqual(0)
    }
  })

  it('pauseOf 返回副本，未知给 null', () => {
    const v = pauseOf('huolang')!
    v.text = '污染'
    expect(pauseOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(pauseOf(bad)).toBeNull()
      expect(pauseLine(bad)).toBe('')
      expect(pauseTicks(bad)).toBe(0)
      expect(isLongPause(bad)).toBe(false)
    }
  })

  it('pauseIds 覆盖全部', () => {
    expect(pauseIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('pauseTicks / isLongPause 一致', () => {
    for (const p of NPC_PROFILES) expect(pauseTicks(p.id)).toBe(pauseOf(p.id)!.ticks)
    const long = NPC_PROFILES.find((p) => pauseTicks(p.id) >= 30)!
    expect(isLongPause(long.id)).toBe(true)
    expect(isLongPause('nope')).toBe(false)
  })

  it('pauseLine 含文字', () => {
    expect(pauseLine('huolang')).toContain(pauseOf('huolang')!.text)
  })
})
