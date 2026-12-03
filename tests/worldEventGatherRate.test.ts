import { describe, it, expect } from 'vitest'
import {
  worldEventGatherRate, EVENT_GATHER_MUL,
} from '../shared/world/worldEventGatherRate'
import { worldEventInProvince } from '../shared/world/worldEvents'
import { worldWeatherAt } from '../shared/world/worldWeather'
import { ALL_PROVINCES, provinceCell } from '../shared/world/worldBounds'

/** 世界事件表用格键 r<row>c<col>，天气用域 id；测试里按格索引对齐 */
const eventOf = (tick: number, province: string) => {
  const cell = provinceCell(province)!
  return worldEventInProvince(tick, `r${cell.row}c${cell.col}`)
}

function findPair(pred: (province: string, tick: number) => boolean): { province: string; tick: number } {
  for (let t = 0; t < 120000; t += 13) {
    for (const province of ALL_PROVINCES) {
      if (pred(province, t)) return { province, tick: t }
    }
  }
  throw new Error('no matching (province, tick) in scan window')
}

const clearNow = (p: string, t: number) => worldWeatherAt(p, t)!.id === 'clear'
const strongWeather = (p: string, t: number) => {
  const w = worldWeatherAt(p, t)!
  return w.id !== 'clear' && w.strength > 0.5
}

describe('worldEventGatherRate 域内采集刷新（天气放慢 × 事件加速）', () => {
  it('事件表只给两种加速：庆典 0.5、商队 0.6，其余事件不改刷新', () => {
    expect(EVENT_GATHER_MUL.festival).toBe(0.5)
    expect(EVENT_GATHER_MUL.caravan).toBe(0.6)
    expect(EVENT_GATHER_MUL.boss).toBe(1)
    expect(EVENT_GATHER_MUL.storm).toBe(1)
  })

  it('庆典期间晴天：刷新恰为 0.5，文案带事件名', () => {
    const { province, tick } = findPair((p, t) => {
      const e = eventOf(t, p)
      return e !== null && e.kind === 'festival' && clearNow(p, t)
    })
    const r = worldEventGatherRate(province, tick)!
    expect(r.eventMul).toBe(0.5)
    expect(r.weatherMul).toBe(1)
    expect(r.respawnMul).toBe(0.5)
    expect(r.text).toContain(eventOf(tick, province)!.name)
  })

  it('商队过境遇雨：刷新 = 天气倍率 × 0.6，天气只放慢、事件只加速', () => {
    const { province, tick } = findPair((p, t) => {
      const e = eventOf(t, p)
      return e !== null && e.kind === 'caravan' && strongWeather(p, t)
    })
    const r = worldEventGatherRate(province, tick)!
    expect(r.eventMul).toBe(0.6)
    expect(r.weatherMul).toBeGreaterThan(1)
    expect(r.respawnMul).toBeCloseTo(r.weatherMul * 0.6, 9)
  })

  it('无事件且晴：刷新恰为 1，文案写「如常」', () => {
    const { province, tick } = findPair((p, t) => eventOf(t, p) === null && clearNow(p, t))
    const r = worldEventGatherRate(province, tick)!
    expect(r.respawnMul).toBe(1)
    expect(r.text).toContain('如常')
  })

  it('全域遍历：刷新恒有限，落在 [0.5, 1.2]，不会因叠加跌破 0.5', () => {
    for (const province of ALL_PROVINCES) {
      for (let t = 0; t < 6000; t += 111) {
        const r = worldEventGatherRate(province, t)
        if (!r) continue
        expect(Number.isFinite(r.respawnMul)).toBe(true)
        expect(r.respawnMul).toBeGreaterThanOrEqual(0.5 - 1e-9)
        expect(r.respawnMul).toBeLessThanOrEqual(1.2 + 1e-9)
      }
    }
  })

  it('坏输入返回 null：未知域、原型链键、非有限或负 tick', () => {
    expect(worldEventGatherRate('nowhere', 100)).toBeNull()
    expect(worldEventGatherRate('toString', 100)).toBeNull()
    expect(worldEventGatherRate('zhongzhou', Number.NaN)).toBeNull()
    expect(worldEventGatherRate('zhongzhou', -1)).toBeNull()
  })
})
