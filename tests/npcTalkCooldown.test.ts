import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  COOLDOWNS, cooldownOf, isCooling, cooldownLine, remaining, cooldownIds,
} from '../shared/social/npcTalkCooldown'

describe('对话冷却', () => {
  it('每人都有冷却时长', () => {
    for (const p of NPC_PROFILES) expect(cooldownOf(p.id)).toBeGreaterThan(0)
    expect(cooldownIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('cooldownOf 未知给 0', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(cooldownOf(bad)).toBe(0)
      expect(isCooling(bad, 0, 0)).toBe(false)
      expect(cooldownLine(bad, 0, 0)).toBe('')
      expect(remaining(bad, 0, 0)).toBe(0)
    }
  })

  it('isCooling 在冷却窗内为真', () => {
    const cd = cooldownOf('huolang')
    expect(isCooling('huolang', 100, 100 + cd - 1)).toBe(true)
    expect(isCooling('huolang', 100, 100 + cd)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(isCooling('huolang', bad, 100)).toBe(false)
      expect(isCooling('huolang', 100, bad)).toBe(false)
    }
  })

  it('remaining 给剩余 tick，过期为 0', () => {
    const cd = cooldownOf('huolang')
    expect(remaining('huolang', 100, 100)).toBe(cd)
    expect(remaining('huolang', 100, 100 + cd + 10)).toBe(0)
  })

  it('cooldownLine 含剩余时间', () => {
    expect(cooldownLine('huolang', 100, 100).length).toBeGreaterThan(0)
  })
})
