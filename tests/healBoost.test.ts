import { describe, expect, it } from 'vitest'
import { STATUSES, applyStatus, healTakenMulOf, type StatusInstance } from '../shared/status'

describe('治疗增效：受到治疗提升（demo 自创，复用 healTakenMul 通道）', () => {
  it('zhiliao 是有益的受治疗增益状态', () => {
    expect(STATUSES.zhiliao.name).toBe('增效')
    expect(STATUSES.zhiliao.effect).toBe('healTakenMul')
    expect(STATUSES.zhiliao.harmful).toBe(false)
  })

  it('挂上后受到治疗乘数 >1，到期回到 1', () => {
    const list: StatusInstance[] = []
    expect(healTakenMulOf(list)).toBe(1)
    applyStatus(list, 'zhiliao', 9, 1.25)
    expect(healTakenMulOf(list)).toBeCloseTo(1.25, 10)
    list.length = 0
    expect(healTakenMulOf(list)).toBe(1)
  })

  it('与重伤（减弱）并存时一增一减相乘', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhiliao', 9, 1.25)
    applyStatus(list, 'zhongshang', 9, 0.8)
    expect(healTakenMulOf(list)).toBeCloseTo(1.25 * 0.8, 10)
  })
})
