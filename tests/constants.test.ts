import { describe, it, expect } from 'vitest'
import { TICK_RATE, TICK_DT, SIM_DT, GRAVITY, JUMP_VELOCITY, PLAYER_W, PLAYER_H } from '../shared/constants'

describe('constants', () => {
  it('tick 率与 tick 间隔互为倒数', () => {
    expect(TICK_RATE).toBe(20)
    expect(TICK_DT).toBeCloseTo(1 / TICK_RATE, 10)
  })

  it('一个 server tick 正好等于 3 个 sim 子步', () => {
    expect(SIM_DT * 3).toBeCloseTo(TICK_DT, 10)
  })

  it('重力向下为正，跳跃初速向上为负', () => {
    expect(GRAVITY).toBeGreaterThan(0)
    expect(JUMP_VELOCITY).toBeLessThan(0)
  })

  it('玩家碰撞盒是 32x48', () => {
    expect(PLAYER_W).toBe(32)
    expect(PLAYER_H).toBe(48)
  })
})
