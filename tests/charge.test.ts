import { describe, it, expect } from 'vitest'

/**
 * 蓄气表现的进出过渡。离开 cast 的那一帧直接把 charge 打成 0，
 * 火苗/冰晶/弓弦会瞬间缩回去；这里让它按时间退下去。
 * demo 自创表现参数，不改服务端蓄气时长或伤害。
 */
import { chargeStep, CHARGE_IN_MS, CHARGE_OUT_MS } from '../client/render/charge'

describe('chargeStep', () => {
  it('施法中跟随目标，离开施法后逐帧退到 0 而不是一帧归零', () => {
    // t=π/18 时 9t=π/2，目标波形正好在峰值 1
    const peakT = Math.PI / 18
    let c = 0
    for (let i = 0; i < 60; i++) c = chargeStep(c, true, peakT, 16)
    expect(c).toBeGreaterThan(0.9)
    const before = c
    const oneFrame = chargeStep(c, false, 0.5, 16)
    expect(oneFrame).toBeLessThan(before)
    expect(oneFrame).toBeGreaterThan(0)
    for (let i = 0; i < 100; i++) c = chargeStep(c, false, 0.5, 16)
    expect(c).toBe(0)
  })

  it('始终落在 0..1', () => {
    let c = 0
    for (let i = 0; i < 500; i++) {
      c = chargeStep(c, i % 40 < 20, i * 0.13, 16)
      expect(c).toBeGreaterThanOrEqual(0)
      expect(c).toBeLessThanOrEqual(1)
    }
  })

  it('入/出时间常数是有限正数', () => {
    expect(CHARGE_IN_MS).toBeGreaterThan(0)
    expect(CHARGE_OUT_MS).toBeGreaterThan(0)
    expect(Number.isFinite(CHARGE_IN_MS)).toBe(true)
    expect(Number.isFinite(CHARGE_OUT_MS)).toBe(true)
  })

  it('坏输入不产出 NaN，也不会卡在非零', () => {
    for (const prev of [NaN, Infinity, -Infinity, -1, 2]) {
      expect(Number.isFinite(chargeStep(prev, true, 0.5, 16))).toBe(true)
    }
    for (const t of [NaN, Infinity]) {
      expect(Number.isFinite(chargeStep(0.5, true, t, 16))).toBe(true)
    }
    for (const dt of [NaN, Infinity, -1]) {
      expect(Number.isFinite(chargeStep(0.5, false, 0.5, dt))).toBe(true)
    }
  })
})
