import { describe, it, expect } from 'vitest'
import { roofLines } from '../client/render/house'
import { screenY } from '../client/render/project'

/** 中心村真实的六间院落尺寸，取自 shared/map.ts 的 obstacles */
const HOUSES = [
  { x: 1024, y: 1030, w: 120, h: 74 },
  { x: 1240, y: 1290, w: 140, h: 58 },
  { x: 1300, y: 1020, w: 96, h: 70 },
  { x: 1010, y: 1250, w: 110, h: 66 },
]
const H = 60

describe('roofLines', () => {
  it('四条横线从上到下依次是 屋面后沿 → 屋脊 → 檐口 → 墙脚', () => {
    for (const o of HOUSES) {
      const L = roofLines(o, H)
      expect(L.back).toBeLessThan(L.ridge)
      expect(L.ridge).toBeLessThan(L.front)
      expect(L.front).toBeLessThan(L.base)
    }
  })

  it('墙高 + 屋顶高 = 总高', () => {
    const L = roofLines(HOUSES[0], H)
    expect(L.wallH + L.roofH).toBeCloseTo(H, 9)
  })

  it('墙脚就是足迹前边缘 —— 屋子必须站在自己的碰撞盒上', () => {
    for (const o of HOUSES) {
      expect(roofLines(o, H).base).toBeCloseTo(screenY(o.y + o.h), 9)
    }
  })

  it('檐口线就是墙顶 —— 差一像素屋顶和墙之间就会露出底色', () => {
    for (const o of HOUSES) {
      const L = roofLines(o, H)
      expect(L.base - L.front).toBeCloseTo(L.wallH, 9)
    }
  })

  it('屋顶不会盖住自己的整面墙 —— 盖住了就读作一块平铺在地上的板', () => {
    for (const o of HOUSES) {
      const L = roofLines(o, H)
      // 墙露出来的高度必须占总高相当一部分
      expect(L.base - L.front).toBeGreaterThan(H * 0.4)
    }
  })

  it('屋脊偏上 —— 俯视带倾角，前坡该比后坡看着大', () => {
    for (const o of HOUSES) {
      const L = roofLines(o, H)
      const backSlope = L.ridge - L.back
      const frontSlope = L.front - L.ridge
      expect(frontSlope).toBeGreaterThan(backSlope)
    }
  })

  it('两坡都有足够高度画瓦格 —— 低于 2px 的坡瓦格画不出来', () => {
    for (const o of HOUSES) {
      const L = roofLines(o, H)
      expect(L.ridge - L.back).toBeGreaterThan(2)
      expect(L.front - L.ridge).toBeGreaterThan(2)
    }
  })

  it('进深越大的屋子屋面越高 —— 屋面纵向跨度包含了足迹的投影纵深', () => {
    const shallow = roofLines({ x: 0, y: 0, w: 100, h: 20 }, H)
    const deep = roofLines({ x: 0, y: 0, w: 100, h: 90 }, H)
    expect(deep.front - deep.back).toBeGreaterThan(shallow.front - shallow.back)
  })

  it('h 变大时墙和屋顶等比长 —— 不会只长一样', () => {
    const a = roofLines(HOUSES[0], 60)
    const b = roofLines(HOUSES[0], 120)
    expect(b.wallH / a.wallH).toBeCloseTo(2, 9)
    expect(b.roofH / a.roofH).toBeCloseTo(2, 9)
  })
})
