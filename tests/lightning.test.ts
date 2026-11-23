import { describe, it, expect } from 'vitest'
import { MAP_H, MAP_W, TICK_RATE } from '../shared/constants'
import { weatherAt } from '../shared/weather'
import { lightningAt, LIGHTNING } from '../shared/lightning'

const RAIN_START = TICK_RATE * 150       // CYCLE[1] = rain
const RAIN_END = RAIN_START + TICK_RATE * 150
const FOG_START = TICK_RATE * 150 * 3    // CYCLE[3] = fog

describe('雨天雷击（纯派生）', () => {
  it('晴天与坏 tick 都没有雷', () => {
    for (const t of [NaN, Infinity, -Infinity, -1, 0, 1, 12345.6]) {
      expect(lightningAt(t)).toBeNull()
    }
  })

  it('雨中确有雷击，且只在雨势够大时落', () => {
    const active: number[] = []
    for (let t = RAIN_START; t < RAIN_END; t++) {
      const b = lightningAt(t)
      if (b) active.push(t)
    }
    expect(active.length).toBeGreaterThan(0)
    for (const t of active) {
      expect(weatherAt(t).id).toBe('rain')
      expect(weatherAt(t).strength).toBeGreaterThanOrEqual(LIGHTNING.minStrength)
    }
  })

  it('雷击落在地图内、半径与伤害为正、带稳定的 id', () => {
    let seen = false
    for (let t = RAIN_START; t < RAIN_END && !seen; t++) {
      const b = lightningAt(t)
      if (!b) continue
      seen = true
      expect(Number.isFinite(b.x)).toBe(true)
      expect(Number.isFinite(b.y)).toBe(true)
      expect(b.x).toBeGreaterThan(0)
      expect(b.x).toBeLessThan(MAP_W)
      expect(b.y).toBeGreaterThan(0)
      expect(b.y).toBeLessThan(MAP_H)
      expect(b.radius).toBeGreaterThan(0)
      expect(b.damage).toBeGreaterThan(0)
      expect(b.id).toMatch(/^bolt-\d+$/)
      expect(lightningAt(t)).toEqual(b)
    }
    expect(seen).toBe(true)
  })

  it('负 tick 落在雨里时 id 也守格式、落点也在图内', () => {
    let found = false
    for (let t = -1; t > -RAIN_END * 3 && !found; t--) {
      const b = lightningAt(t)
      if (!b) continue
      found = true
      expect(b.id).toMatch(/^bolt-\d+$/)
      expect(b.x).toBeGreaterThan(0)
      expect(b.x).toBeLessThan(MAP_W)
      expect(b.y).toBeGreaterThan(0)
      expect(b.y).toBeLessThan(MAP_H)
      expect(b.id).not.toContain('--')
    }
    expect(found).toBe(true)
  })

  it('雾天没有雷 —— 不是随便每隔几秒都落一下', () => {
    for (let t = FOG_START; t < FOG_START + TICK_RATE * 150; t++) {
      expect(lightningAt(t)).toBeNull()
    }
  })

  it('一阵雷只持续很少几 tick，不是整场雨都在打雷', () => {
    let active = 0
    for (let t = RAIN_START; t < RAIN_END; t++) if (lightningAt(t)) active++
    // 一场雨 3000 tick，最多 25 个落雷窗口 × 5 tick = 125，远小于整场雨
    expect(active).toBeLessThanOrEqual(125)
    expect(active).toBeLessThan((RAIN_END - RAIN_START) / 20)
  })
})
