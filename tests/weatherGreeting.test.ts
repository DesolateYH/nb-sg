import { describe, it, expect } from 'vitest'
import { weatherGreeting, GREETING_NPCS } from '../shared/world/weatherGreeting'

describe('weatherGreeting — NPC 按天气与地带打招呼', () => {
  it('三名 NPC 在四种天气都有招呼', () => {
    for (const npc of GREETING_NPCS) {
      for (const w of ['clear', 'rain', 'fog', 'dust']) {
        expect(weatherGreeting(npc, w, 'bamboo').length).toBeGreaterThan(0)
      }
    }
  })

  it('同 NPC 不同天气招呼不同', () => {
    const a = weatherGreeting('huolang', 'clear', 'bamboo')
    const b = weatherGreeting('huolang', 'rain', 'bamboo')
    expect(a).not.toBe(b)
  })

  it('同 NPC 同天气不同地带招呼不同', () => {
    const a = weatherGreeting('tiejiang', 'rain', 'bamboo')
    const b = weatherGreeting('tiejiang', 'rain', 'scree')
    expect(a).not.toBe(b)
  })

  it('未知 NPC / 天气 / 地带与原型键返回空串', () => {
    expect(weatherGreeting('nope', 'clear', 'bamboo')).toBe('')
    expect(weatherGreeting('toString', 'clear', 'bamboo')).toBe('')
    expect(weatherGreeting('huolang', 'nope', 'bamboo')).toBe('')
    expect(weatherGreeting('huolang', 'clear', 'nope')).toBe('')
    expect(weatherGreeting('huolang', 'toString', 'bamboo')).toBe('')
  })
})
