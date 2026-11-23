import { describe, expect, it } from 'vitest'
import {
  ATTACK_ACTIVE_END, ATTACK_CANCEL_AT, ATTACK_RISE, swingPhase,
} from '../client/render/attackRhythm'

describe('attackRhythm 普攻挥击相位', () => {
  it('刚出手时是起手段，强度为 0，不可取消', () => {
    const p = swingPhase(0.35, 0.35)
    expect(p.progress).toBe(0)
    expect(p.stage).toBe('windup')
    expect(p.intensity).toBe(0)
    expect(p.cancelable).toBe(false)
  })

  it('起手结束的边界进入命中段，强度达到峰值', () => {
    const p = swingPhase(0.35 * (1 - ATTACK_RISE), 0.35)
    expect(p.progress).toBeCloseTo(ATTACK_RISE, 10)
    expect(p.stage).toBe('active')
    expect(p.intensity).toBeCloseTo(1, 10)
  })

  it('命中段结束的边界进入收招段，强度开始回落', () => {
    const p = swingPhase(0.35 * (1 - ATTACK_ACTIVE_END), 0.35)
    expect(p.progress).toBeCloseTo(ATTACK_ACTIVE_END, 10)
    expect(p.stage).toBe('recovery')
    expect(p.intensity).toBeLessThan(1)
    expect(p.intensity).toBeGreaterThan(0)
  })

  it('取消窗口之前不可取消，进入窗口后可取消', () => {
    const before = swingPhase(0.35 * (1 - (ATTACK_CANCEL_AT - 0.1)), 0.35)
    const after = swingPhase(0.35 * (1 - (ATTACK_CANCEL_AT + 0.1)), 0.35)
    expect(before.cancelable).toBe(false)
    expect(after.cancelable).toBe(true)
  })

  it('CD 走完时进度为 1、强度归零', () => {
    const p = swingPhase(0, 0.35)
    expect(p.progress).toBe(1)
    expect(p.stage).toBe('idle')
    expect(p.intensity).toBe(0)
  })

  it('剩余时间超出总 CD 或为负时夹回合法区间', () => {
    expect(swingPhase(0.7, 0.35).progress).toBe(0)
    expect(swingPhase(-0.1, 0.35).progress).toBe(1)
  })

  it('坏输入（NaN / Infinity / 非正总时长）退化为 idle 而不是画出坏帧', () => {
    const bad = swingPhase(NaN, 0.35)
    expect(bad).toEqual({ progress: 0, stage: 'idle', intensity: 0, cancelable: false })
    expect(swingPhase(0.1, 0)).toEqual(bad)
    expect(swingPhase(Infinity, 0.35)).toEqual(bad)
    expect(swingPhase(0.1, -1)).toEqual(bad)
  })
})
