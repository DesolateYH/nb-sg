import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  WEATHERS, weatherResponse, weatherMood, weatherLine, weatherTip, weatherIds,
} from '../shared/behavior/weatherReaction'

describe('NPC 天气反应', () => {
  it('天气名录非空，每人每天气都有反应', () => {
    expect(WEATHERS.length).toBeGreaterThan(0)
    for (const p of NPC_PROFILES) {
      for (const w of WEATHERS) expect(weatherResponse(p.id, w).length).toBeGreaterThan(0)
    }
  })

  it('weatherResponse / weatherMood 守门', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(weatherResponse(bad, WEATHERS[0])).toBe('')
      expect(weatherResponse('huolang', bad)).toBe('')
      expect(weatherMood(bad, WEATHERS[0])).toBe(0)
      expect(weatherLine(bad, WEATHERS[0])).toBe('')
      expect(weatherTip(bad, WEATHERS[0])).toBe('')
      expect(weatherIds(bad)).toEqual([])
    }
  })

  it('weatherMood 是 -1/0/+1', () => {
    for (const p of NPC_PROFILES) {
      for (const w of WEATHERS) expect([-1, 0, 1]).toContain(weatherMood(p.id, w))
    }
  })

  it('weatherIds 返回该 NPC 有反应的天气', () => {
    for (const p of NPC_PROFILES) expect(weatherIds(p.id)).toContain(WEATHERS[0])
    expect(weatherIds('nope')).toEqual([])
  })

  it('weatherTip 给出玩家可执行的提示', () => {
    for (const w of WEATHERS) expect(weatherTip('huolang', w).length).toBeGreaterThan(0)
    expect(weatherTip('huolang', 'nope')).toBe('')
  })

  it('weatherLine 含 NPC 名与反应', () => {
    const line = weatherLine('huolang', WEATHERS[0])
    expect(line).toContain(NPC_PROFILES.find((p) => p.id === 'huolang')!.name)
    expect(line).toContain(weatherResponse('huolang', WEATHERS[0]))
  })
})
