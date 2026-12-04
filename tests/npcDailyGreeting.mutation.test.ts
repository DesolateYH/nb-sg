import { describe, expect, it } from 'vitest'
import { dailyGreetingOf } from '../shared/npcDailyGreeting'
import { NPCS } from '../shared/npc'

describe('npcDailyGreeting 变异硬化：哈希起点按 NPC 区分、天数向下取整', () => {
  it('同一天不同 NPC 的问候起点不全相同（哈希确实读入了 id 的字符）', () => {
    const day0 = new Set(NPCS.map((n) => dailyGreetingOf(n.id, 0)))
    expect(day0.size).toBeGreaterThan(1)
  })

  it('小数天数向下取整：1.5 天与第 1 天问候相同，而不是第 2 天', () => {
    const id = NPCS[0].id
    expect(dailyGreetingOf(id, 1.5)).toBe(dailyGreetingOf(id, 1))
    expect(dailyGreetingOf(id, 1.5)).not.toBe(dailyGreetingOf(id, 2))
  })
})
