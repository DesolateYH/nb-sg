import { describe, it, expect } from 'vitest'
import { SLAM_SHAKE, slamShakeFor } from '../client/render/impactFeel'

/**
 * 重击砸地的震动。原实现是「在圈里就 220ms/0.009，否则不晃」——
 * 站在圈心挨一下和擦着边挨一下震动完全相同，读不出冲击离自己多近。
 * 这里把「在不在圈里」和「离圈心多近」一起做成纯数据：圈心仍是旧值，
 * 越靠边越轻，站在圈外仍然完全不晃（判据与旧式逐值同义）。
 */
describe('slamShakeFor', () => {
  it('圈心保留旧强度 220ms/0.009', () => {
    expect(SLAM_SHAKE).toEqual({ durationMs: 220, intensity: 0.009 })
    expect(slamShakeFor(0, 130, 18)).toEqual(SLAM_SHAKE)
  })

  it('圈外完全不晃，边界上（含等号）会晃', () => {
    expect(slamShakeFor(149, 130, 18)).toBeNull()
    expect(slamShakeFor(148, 130, 18)).not.toBeNull()
  })

  it('离圈心越近晃得越实，但再近也不超过圈心档', () => {
    const edge = slamShakeFor(140, 130, 18)!
    const mid = slamShakeFor(70, 130, 18)!
    const center = slamShakeFor(0, 130, 18)!
    expect(edge.intensity).toBeLessThan(mid.intensity)
    expect(mid.intensity).toBeLessThan(center.intensity)
    expect(edge.durationMs).toBeLessThan(center.durationMs)
  })

  it('NaN / +Infinity 距离不晃（与旧 `dist <= radius+R` 同义）', () => {
    expect(slamShakeFor(Number.NaN, 130, 18)).toBeNull()
    expect(slamShakeFor(Number.POSITIVE_INFINITY, 130, 18)).toBeNull()
  })

  it('零半径零玩家半径仍按等号命中', () => {
    expect(slamShakeFor(0, 0, 0)).toEqual(SLAM_SHAKE)
    expect(slamShakeFor(0.01, 0, 0)).toBeNull()
  })
})
