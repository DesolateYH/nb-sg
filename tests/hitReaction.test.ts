import { describe, expect, it } from 'vitest'
import {
  STAGGER_RISE, staggerIntensity, staggerRecovering,
} from '../client/render/hitReaction'

describe('hitReaction 受击打断与恢复', () => {
  it('刚受击时强度为 0，随快速起势升到峰值', () => {
    expect(staggerIntensity(0, 0.5)).toBe(0)
    expect(staggerIntensity(0.5 * STAGGER_RISE, 0.5)).toBeCloseTo(1, 10)
  })

  it('起势之后进入恢复段，强度缓慢回落', () => {
    const mid = 0.5 * (STAGGER_RISE + 1) / 2
    const v = staggerIntensity(mid, 0.5)
    expect(v).toBeGreaterThan(0)
    expect(v).toBeLessThan(1)
    expect(staggerRecovering(mid, 0.5)).toBe(true)
  })

  it('恢复段刚开始不算在起势里', () => {
    expect(staggerRecovering(0.5 * STAGGER_RISE, 0.5)).toBe(true)
    expect(staggerRecovering(0.5 * (STAGGER_RISE - 0.01), 0.5)).toBe(false)
  })

  it('走完时长强度归零、不再恢复', () => {
    expect(staggerIntensity(0.5, 0.5)).toBe(0)
    expect(staggerIntensity(0.8, 0.5)).toBe(0)
    expect(staggerRecovering(0.5, 0.5)).toBe(false)
    expect(staggerRecovering(0.8, 0.5)).toBe(false)
  })

  it('负时间按刚受击处理', () => {
    expect(staggerIntensity(-1, 0.5)).toBe(0)
    expect(staggerRecovering(-1, 0.5)).toBe(false)
  })

  it('极小正时长下起势下溢为 0 时，受击那一帧也不算在恢复段', () => {
    // duration * STAGGER_RISE 在次正规数下会下溢成 0；此时 recovering 不能
    // 把 elapsed=0 这一帧判成「正在恢复」，否则与 intensity=0 自相矛盾。
    expect(staggerRecovering(0, Number.MIN_VALUE)).toBe(false)
    expect(staggerIntensity(0, Number.MIN_VALUE)).toBe(0)
  })

  it('坏输入与非法时长退化为无受击，不产生 NaN 强度', () => {
    expect(staggerIntensity(NaN, 0.5)).toBe(0)
    expect(staggerIntensity(0.1, Infinity)).toBe(0)
    expect(staggerIntensity(0.1, 0)).toBe(0)
    expect(staggerIntensity(0.1, -1)).toBe(0)
    expect(staggerRecovering(NaN, 0.5)).toBe(false)
    expect(staggerRecovering(0.1, 0)).toBe(false)
  })
})
