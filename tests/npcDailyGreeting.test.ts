import { describe, it, expect } from 'vitest'
import { dailyGreetingOf, DAILY_GREETINGS } from '../shared/npcDailyGreeting'

describe('dailyGreetingOf NPC 每日问候轮换', () => {
  it('同一 NPC 同一天问候固定', () => {
    expect(dailyGreetingOf('huolang', 12)).toBe(dailyGreetingOf('huolang', 12))
  })

  it('连续 N 天把问候池轮换一遍，每天一句且不重复', () => {
    const week = Array.from({ length: DAILY_GREETINGS.length }, (_, d) => dailyGreetingOf('tiejiang', d))
    expect(new Set(week).size).toBe(DAILY_GREETINGS.length)
    for (const line of week) expect(DAILY_GREETINGS).toContain(line)
  })

  it('负天数与非有限天数也落在问候池内，非有限按第 0 天处理', () => {
    expect(DAILY_GREETINGS).toContain(dailyGreetingOf('huolang', -3))
    expect(dailyGreetingOf('huolang', Number.NaN)).toBe(dailyGreetingOf('huolang', 0))
    expect(dailyGreetingOf('huolang', Number.POSITIVE_INFINITY)).toBe(dailyGreetingOf('huolang', 0))
  })

  it('未知 NPC 与坏 id 返回空串', () => {
    expect(dailyGreetingOf('nope', 1)).toBe('')
    expect(dailyGreetingOf('constructor', 1)).toBe('')
    expect(dailyGreetingOf(null, 1)).toBe('')
  })

  it('问候池本身是只读副本，改返回值不会影响后续', () => {
    expect(DAILY_GREETINGS.length).toBeGreaterThanOrEqual(4)
    expect(Object.isFrozen(DAILY_GREETINGS)).toBe(true)
  })
})
