import { describe, it, expect } from 'vitest'

/**
 * 朝向插值。远端实体的快照每 tick 到一帧，facing 取新帧会让角色在屏幕上
 * 瞬间跳转；按最短弧插值才是连续的转身。demo 表现逻辑，不改权威坐标。
 */
import { angleDelta, angleLerp, normalizeAngle } from '../client/render/angle'
import { Interpolator } from '../client/net/Interpolator'

interface Ent { id: string; x: number; y: number; facing: number; hp: number }
const ent = (id: string, x: number, facing: number, hp = 10): Ent => ({ id, x, y: 0, facing, hp })

describe('normalizeAngle', () => {
  it('把任意角度折进 [-π, π)', () => {
    expect(normalizeAngle(0)).toBe(0)
    expect(Math.abs(normalizeAngle(Math.PI * 3))).toBeCloseTo(Math.PI, 6)
    expect(Math.abs(normalizeAngle(-Math.PI * 3))).toBeCloseTo(Math.PI, 6)
    for (const a of [-20, -7.3, -Math.PI, -0.1, 0, 0.1, Math.PI, 7.3, 20]) {
      const n = normalizeAngle(a)
      expect(n).toBeGreaterThanOrEqual(-Math.PI)
      expect(n).toBeLessThan(Math.PI)
    }
  })

  it('非有限角度退化成 0', () => {
    for (const a of [NaN, Infinity, -Infinity]) expect(normalizeAngle(a)).toBe(0)
  })
})

describe('angleDelta / angleLerp', () => {
  it('最短弧：不会绕远路 ±2π', () => {
    expect(angleDelta(0.1, 0.2)).toBeCloseTo(0.1, 6)
    expect(angleDelta(0, Math.PI * 2 - 0.1)).toBeCloseTo(-0.1, 6)
    expect(Math.abs(angleDelta(Math.PI - 0.1, -Math.PI + 0.1))).toBeLessThan(0.3)
  })

  it('跨 ±π 的插值走短边', () => {
    const mid = angleLerp(Math.PI - 0.1, -Math.PI + 0.1, 0.5)
    expect(Math.cos(mid)).toBeCloseTo(-1, 6)
    expect(Math.sin(mid)).toBeCloseTo(0, 6)
  })

  it('插值的结果仍在 [-π, π)，t 钳制在 0..1', () => {
    expect(angleLerp(0, 1, -5)).toBeCloseTo(0, 6)
    expect(angleLerp(0, 1, 5)).toBeCloseTo(1, 6)
    const r = angleLerp(2.9, -2.9, 0.5)
    expect(r).toBeGreaterThanOrEqual(-Math.PI)
    expect(r).toBeLessThan(Math.PI)
  })

  it('非有限输入不会产出 NaN', () => {
    for (const f of [NaN, Infinity]) {
      expect(Number.isFinite(angleLerp(f, 1, 0.5))).toBe(true)
      expect(Number.isFinite(angleLerp(1, f, 0.5))).toBe(true)
      expect(Number.isFinite(angleDelta(f, 1))).toBe(true)
    }
  })
})

describe('Interpolator 朝向', () => {
  it('两帧之间朝向按最短弧插值，而非取新帧跳变', () => {
    const interp = new Interpolator<Ent>()
    interp.push(1000, [ent('a', 0, 0)])
    interp.push(1050, [ent('a', 0, Math.PI / 2)])
    const mid = interp.sample(1025)[0].facing
    expect(mid).toBeCloseTo(Math.PI / 4, 6)
  })

  it('跨 ±π 的两帧朝向走短边', () => {
    const interp = new Interpolator<Ent>()
    interp.push(1000, [ent('a', 0, Math.PI - 0.1)])
    interp.push(1050, [ent('a', 0, -Math.PI + 0.1)])
    const mid = interp.sample(1025)[0].facing
    expect(Math.cos(mid)).toBeCloseTo(-1, 5)
  })

  it('非位置字段仍取新帧（旧契约不破坏）', () => {
    const interp = new Interpolator<Ent>()
    interp.push(1000, [ent('a', 0, 0, 10)])
    interp.push(1050, [ent('a', 0, 1, 3)])
    const out = interp.sample(1025)[0]
    expect(out.hp).toBe(3)
    expect(out.facing).toBeCloseTo(0.5, 6)
  })

  it('瞬移吸附时朝向直接取新帧，不横穿旋转', () => {
    const interp = new Interpolator<Ent>()
    interp.push(1000, [{ id: 'a', x: 0, y: 0, facing: 0, hp: 10 }])
    interp.push(1050, [{ id: 'a', x: 2000, y: 0, facing: 2, hp: 10 }])
    const out = interp.sample(1025)[0]
    expect(out.x).toBe(2000)
    expect(out.facing).toBe(2)
  })

  it('非有限朝向不污染采样', () => {
    const interp = new Interpolator<Ent>()
    interp.push(1000, [ent('a', 0, NaN)])
    interp.push(1050, [ent('a', 0, 1)])
    const out = interp.sample(1025)[0]
    expect(Number.isFinite(out.facing)).toBe(true)
  })
})
