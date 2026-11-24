/**
 * 海岸线子系统（shared/world/coastline.ts）的行为测试。
 *
 * 纯数据模块：曲线采样、港口锚点、渡轮航线都不进协议、不进存档。
 * 这里钉的是「同一 t 永远采到同一点」「表里的引用都指向真港口」这类契约，
 * 防止后来接线的人改了采样公式却没人发现港口漂离海岸。
 */
import { describe, it, expect } from 'vitest'
import {
  COAST_DOMAIN, coastPointAt, coastPolyline,
  PORTS, FERRY_ROUTES, ferryRoutesFrom, ferryBetween,
} from '../shared/world/coastline'

describe('coastline —— 核心采样', () => {
  it('同一参数采到同一点，且坐标落在全域边界内', () => {
    for (const t of [0, 0.1, 0.25, 0.5, 0.75, 1]) {
      const p = coastPointAt(t)
      expect(Number.isFinite(p.x)).toBe(true)
      expect(Number.isFinite(p.y)).toBe(true)
      expect(p.x).toBeGreaterThanOrEqual(0)
      expect(p.x).toBeLessThanOrEqual(COAST_DOMAIN.width)
      expect(p.y).toBeGreaterThanOrEqual(0)
      expect(p.y).toBeLessThanOrEqual(COAST_DOMAIN.height)
      expect(coastPointAt(t)).toEqual(p)
    }
  })

  it('折线采样首尾对应 t=0 / t=1，点数由入参决定', () => {
    const line = coastPolyline(16)
    expect(line).toHaveLength(17)
    expect(line[0]).toEqual(coastPointAt(0))
    expect(line[16]).toEqual(coastPointAt(1))
  })
})

describe('coastline —— 港口与渡轮表', () => {
  it('港口坐标有限且互异，航线两端都指向真港口', () => {
    expect(PORTS.length).toBeGreaterThanOrEqual(6)
    const ids = new Set(PORTS.map((p) => p.id))
    expect(ids.size).toBe(PORTS.length)
    for (const p of PORTS) {
      expect(Number.isFinite(p.x)).toBe(true)
      expect(Number.isFinite(p.y)).toBe(true)
    }
    expect(FERRY_ROUTES.length).toBeGreaterThanOrEqual(5)
    for (const r of FERRY_ROUTES) {
      expect(ids.has(r.from)).toBe(true)
      expect(ids.has(r.to)).toBe(true)
      expect(r.from).not.toBe(r.to)
      expect(r.distance).toBeGreaterThan(0)
      expect(r.minutes).toBeGreaterThan(0)
      expect(r.fare).toBeGreaterThan(0)
    }
  })

  it('按港口查航线与查两地直达，返回的是表里的同一条记录', () => {
    const r = FERRY_ROUTES[0]
    expect(ferryRoutesFrom(r.from)).toContain(r)
    expect(ferryRoutesFrom(r.to)).toContain(r)
    expect(ferryBetween(r.from, r.to)).toBe(r)
    expect(ferryBetween(r.to, r.from)).toBe(r)
  })
})
