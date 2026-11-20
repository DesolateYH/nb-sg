import { describe, it, expect } from 'vitest'

/**
 * 死亡塌陷。玩家过去是瞬间换成一张摊平的轮廓；这里把塌陷做成有进度的姿态，
 * 和怪的压扁淡出用同一组终点值。demo 自创表现参数。
 */
import { DEATH_MS, deathPose } from '../client/render/deathPose'

describe('deathPose', () => {
  it('t=0 是完整站姿，结束时压扁淡出', () => {
    const start = deathPose(0, DEATH_MS)
    expect(start.squashY).toBeCloseTo(1, 6)
    expect(start.stretchX).toBeCloseTo(1, 6)
    expect(start.alpha).toBeCloseTo(1, 6)
    const end = deathPose(DEATH_MS, DEATH_MS)
    expect(end.squashY).toBeCloseTo(0.3, 6)
    expect(end.stretchX).toBeCloseTo(1.15, 6)
    expect(end.alpha).toBeCloseTo(0, 6)
  })

  it('塌陷过程单调、不越过终点', () => {
    let lastY = Infinity
    let lastX = -Infinity
    let lastA = Infinity
    for (let t = 0; t <= DEATH_MS; t += 10) {
      const p = deathPose(t, DEATH_MS)
      expect(p.squashY).toBeLessThanOrEqual(lastY)
      expect(p.stretchX).toBeGreaterThanOrEqual(lastX)
      expect(p.alpha).toBeLessThanOrEqual(lastA)
      expect(p.squashY).toBeGreaterThanOrEqual(0.3)
      expect(p.stretchX).toBeLessThanOrEqual(1.15)
      expect(p.alpha).toBeGreaterThanOrEqual(0)
      lastY = p.squashY
      lastX = p.stretchX
      lastA = p.alpha
    }
  })

  it('超过时长后钳在终点，不反弹', () => {
    const end = deathPose(DEATH_MS * 10, DEATH_MS)
    expect(end.squashY).toBeCloseTo(0.3, 6)
    expect(end.alpha).toBe(0)
  })

  it('早于起点 / 坏输入退成站姿', () => {
    for (const t of [-100, NaN, Infinity, -Infinity]) {
      const p = deathPose(t, DEATH_MS)
      expect(Number.isFinite(p.squashY)).toBe(true)
      expect(Number.isFinite(p.stretchX)).toBe(true)
      expect(Number.isFinite(p.alpha)).toBe(true)
      expect(p.alpha).toBeGreaterThanOrEqual(0)
      expect(p.alpha).toBeLessThanOrEqual(1)
    }
    for (const d of [0, -1, NaN, Infinity]) {
      expect(Number.isFinite(deathPose(100, d).alpha)).toBe(true)
    }
  })
})
