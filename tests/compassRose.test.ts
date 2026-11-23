import { describe, expect, it } from 'vitest'
import { compassRose } from '../client/ui/compassRose'

describe('compassRose — 罗盘八向字标位置', () => {
  it('八个方位各一字标，按角度落在圆周上', () => {
    const marks = compassRose(200, 200, 80)
    expect(marks).toHaveLength(8)
    expect(marks.map((m) => m.label)).toEqual(['东', '东南', '南', '西南', '西', '西北', '北', '东北'])
    const north = marks.find((m) => m.label === '北')!
    expect(north.x).toBeCloseTo(200)
    expect(north.y).toBeCloseTo(200 - 80)
    const east = marks.find((m) => m.label === '东')!
    expect(east.x).toBeCloseTo(200 + 80)
    expect(east.y).toBeCloseTo(200)
  })

  it('半径按给定值缩放', () => {
    const a = compassRose(0, 0, 50).find((m) => m.label === '东')!
    const b = compassRose(0, 0, 100).find((m) => m.label === '东')!
    expect(a.x).toBeCloseTo(50)
    expect(b.x).toBeCloseTo(100)
  })

  it('坏半径返回空，不画 NaN', () => {
    expect(compassRose(0, 0, 0)).toEqual([])
    expect(compassRose(0, 0, NaN)).toEqual([])
    expect(compassRose(NaN, 0, 50)).toEqual([])
  })

  it('有限但极大的中心/半径相加溢出时返回空', () => {
    // cx + cos(a)*radius 溢出成 Infinity —— 不把非有限坐标喂给渲染层
    expect(compassRose(1.7e308, 0, 1e308)).toEqual([])
  })
})
