import { describe, it, expect } from 'vitest'
import { landmarkBearing, landmarkOf, landmarkPos } from '../shared/world/landmarks'

describe('landmarkBearing 地标方位', () => {
  it('站在地标正西边，方位是东；正东边是西', () => {
    const l = landmarkOf('lm-wangzhu')!
    const p = landmarkPos(l)
    // 站在正西 300px 处，地标在东边
    expect(landmarkBearing(l.id, p.x - 300, p.y)).toBe('东')
    // 站在正东 300px 处，地标在西边
    expect(landmarkBearing(l.id, p.x + 300, p.y)).toBe('西')
  })

  it('站在正北边，方位是南；正南边是北', () => {
    const l = landmarkOf('lm-wangzhu')!
    const p = landmarkPos(l)
    expect(landmarkBearing(l.id, p.x, p.y - 300)).toBe('南')
    expect(landmarkBearing(l.id, p.x, p.y + 300)).toBe('北')
  })

  it('正好站在地标上返回「此处」', () => {
    const l = landmarkOf('lm-wangzhu')!
    const p = landmarkPos(l)
    expect(landmarkBearing(l.id, p.x, p.y)).toBe('此处')
  })

  it('未知 id / 非有限坐标返回空串', () => {
    expect(landmarkBearing('nope', 100, 100)).toBe('')
    expect(landmarkBearing('toString', 100, 100)).toBe('')
    expect(landmarkBearing('lm-wangzhu', NaN, 100)).toBe('')
    expect(landmarkBearing('lm-wangzhu', 100, Infinity)).toBe('')
  })
})
