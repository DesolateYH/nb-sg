import { describe, it, expect } from 'vitest'
import { weatherGatherPace, WEATHER_GATHER_FULL } from '../shared/world/weatherGatherPace'
import { worldAt, PROVINCE_SIZE, ALL_PROVINCES } from '../shared/world/worldBounds'
import { weatherAtWorld } from '../shared/world/worldWeather'

const CENTER = (id: string) => worldAt(id, PROVINCE_SIZE / 2, PROVINCE_SIZE / 2)!

/** 扫一段 tick，找第一个满足条件的读数（测试里不依赖具体相位） */
function findTick(x: number, y: number, pred: (id: string, strength: number) => boolean): number {
  for (let t = 0; t < 200000; t += 7) {
    const w = weatherAtWorld(x, y, t)!
    if (pred(w.id, w.strength)) return t
  }
  throw new Error('no matching tick in scan window')
}

describe('weatherGatherPace 天气对采集节奏', () => {
  it('晴天采集节奏如常：倍率恰为 1，文案说如常', () => {
    const { x, y } = CENTER('zhongzhou')
    const t = findTick(x, y, (id) => id === 'clear')
    const pace = weatherGatherPace(x, y, t)!
    expect(pace.weather).toBe('clear')
    expect(pace.respawnMul).toBe(1)
    expect(pace.text).toContain('如常')
  })

  it('满强度的雨天刷新变慢，倍率落在该天气满强度系数上', () => {
    const { x, y } = CENTER('donglai')
    const t = findTick(x, y, (id, s) => id === 'rain' && s > 0.99)
    const pace = weatherGatherPace(x, y, t)!
    expect(pace.weather).toBe('rain')
    // 强度 >0.99 时倍率贴近满强度系数 1.2，但不超过它
    expect(pace.respawnMul).toBeGreaterThan(1.19)
    expect(pace.respawnMul).toBeLessThanOrEqual(WEATHER_GATHER_FULL.rain + 1e-9)
    expect(pace.text).toContain('慢')
  })

  it('倍率恒 >= 1 且有限，遍历多域多 tick 不出现 NaN 或加速', () => {
    for (const id of ALL_PROVINCES) {
      const { x, y } = CENTER(id)
      for (let t = 0; t < 4000; t += 97) {
        const pace = weatherGatherPace(x, y, t)
        if (!pace) continue
        expect(Number.isFinite(pace.respawnMul)).toBe(true)
        expect(pace.respawnMul).toBeGreaterThanOrEqual(1)
        expect(pace.respawnMul).toBeLessThanOrEqual(Math.max(...Object.values(WEATHER_GATHER_FULL)) + 1e-9)
      }
    }
  })

  it('坏输入返回 null：界外坐标、非有限坐标、坏 tick', () => {
    const { x, y } = CENTER('zhongzhou')
    expect(weatherGatherPace(-5, -5, 100)).toBeNull()
    expect(weatherGatherPace(Number.NaN, y, 100)).toBeNull()
    expect(weatherGatherPace(x, y, Number.POSITIVE_INFINITY)).toBeNull()
    expect(weatherGatherPace(x, y, -1)).toBeNull()
  })
})
