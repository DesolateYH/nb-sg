import { describe, it, expect } from 'vitest'
import { MAP_H, MAP_W, RING_INNER, RING_MID } from '../shared/constants'
import { BAJUN_EAST, blocked, ringAt, ringRadiusAt } from '../shared/map'
import { STELE_CLEAR, steleSites } from '../client/render/steles'

const sites = steleSites(BAJUN_EAST)

describe('界碑选址', () => {
  it('两条地带边界上都有 —— 只在一条上立的话，另一条跨过去时没有任何地标', () => {
    expect(sites.some((s) => s.base === RING_INNER)).toBe(true)
    expect(sites.some((s) => s.base === RING_MID)).toBe(true)
  })

  it('一条边界上不止一块 —— 一块碑只管一个方位，绕着走会看不见', () => {
    expect(sites.filter((s) => s.base === RING_INNER).length).toBeGreaterThanOrEqual(3)
    expect(sites.filter((s) => s.base === RING_MID).length).toBeGreaterThanOrEqual(3)
  })

  it('没有一块立在障碍里 —— 长在断墙中间的碑读作穿模', () => {
    for (const s of sites) {
      expect(blocked(BAJUN_EAST, s.x, s.y, STELE_CLEAR)).toBe(false)
    }
  })

  it('没有一块贴着图边 —— 贴边的碑会被谷壁的影子压掉一半', () => {
    for (const s of sites) {
      expect(s.x).toBeGreaterThan(STELE_CLEAR * 2)
      expect(s.y).toBeGreaterThan(STELE_CLEAR * 2)
      expect(s.x).toBeLessThan(MAP_W - STELE_CLEAR * 2)
      expect(s.y).toBeLessThan(MAP_H - STELE_CLEAR * 2)
    }
  })

  it('推挤幅度有限 —— 推太远就不在边界上了，那块碑立在哪儿都一样', () => {
    for (const s of sites) {
      const r = Math.hypot(s.x - MAP_W / 2, s.y - MAP_H / 2)
      expect(Math.abs(r - ringRadiusAt(s.base, s.angle))).toBeLessThanOrEqual(130)
    }
  })

  it('碑面写的是**往外**那一带 —— 界碑指的是过去之后的地方', () => {
    for (const s of sites) {
      const a = s.angle
      const rOut = ringRadiusAt(s.base, a) + 60
      const outside = ringAt(MAP_W / 2 + Math.cos(a) * rOut, MAP_H / 2 + Math.sin(a) * rOut)
      expect(s.terrain).toBe(outside)
    }
  })

  it('两块之间不会挤在一起', () => {
    for (let i = 0; i < sites.length; i++) {
      for (let k = i + 1; k < sites.length; k++) {
        expect(Math.hypot(sites[i].x - sites[k].x, sites[i].y - sites[k].y))
          .toBeGreaterThan(120)
      }
    }
  })

  it('每次算出来一样 —— 静态地标不能每局换地方', () => {
    expect(steleSites(BAJUN_EAST)).toEqual(sites)
  })
})
