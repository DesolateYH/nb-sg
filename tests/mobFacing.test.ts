import { describe, it, expect } from 'vitest'
import { lerpAngle, FACING_RATE } from '../client/render/mobStage'

/**
 * 怪的朝向平滑。快照里的 facing 是服务端一步算出的量，玩家进射程那一帧
 * 可能从 170° 直接翻到 -170°：直接拿它画，整只怪会瞬间掉头。
 * 这里按最短弧插值，一帧只走一截，方向感连续。
 *
 * FACING_RATE 是 demo 自创的表现参数（1/s），不改任何权威朝向。
 */
const D = Math.PI / 180

describe('lerpAngle —— 怪朝向最短弧插值', () => {
  it('一帧走完整段时，跨 ±π 走短线而不是绕一整圈', () => {
    const from = 170 * D
    const to = -170 * D
    const out = lerpAngle(from, to, 1000, 1)
    // 短线是 +20°，长线是 -340°；两者的终点角度等价，但数值差一整圈
    expect(out).toBeCloseTo(from + 20 * D, 6)
    expect(out).not.toBeCloseTo(from - 340 * D, 6)
  })

  it('反向跨 ±π 同样走短线', () => {
    const from = -170 * D
    const to = 170 * D
    expect(lerpAngle(from, to, 1000, 1)).toBeCloseTo(from - 20 * D, 6)
  })

  it('dt=0 或 rate=0 时保持原朝向；rate 为负/NaN 也不产出 NaN', () => {
    expect(lerpAngle(1, 2, 0, 10)).toBe(1)
    expect(lerpAngle(1, 2, 16, 0)).toBe(1)
    for (const rate of [-1, NaN, Infinity]) {
      const out = lerpAngle(1, 2, 16, rate)
      expect(Number.isFinite(out)).toBe(true)
    }
  })

  it('小 dt 只走一截，且逐步收敛到目标', () => {
    let a = 0
    for (let i = 0; i < 200; i++) a = lerpAngle(a, Math.PI / 2, 16, FACING_RATE)
    expect(a).toBeCloseTo(Math.PI / 2, 4)
    expect(lerpAngle(0, Math.PI / 2, 16, FACING_RATE)).toBeGreaterThan(0)
    expect(lerpAngle(0, Math.PI / 2, 16, FACING_RATE)).toBeLessThan(Math.PI / 2)
  })

  it('非有限 from/to 不把 NaN 写回朝向', () => {
    expect(lerpAngle(NaN, 1, 16, 10)).toBe(1)
    expect(lerpAngle(Infinity, 1, 16, 10)).toBe(1)
    expect(lerpAngle(1, NaN, 16, 10)).toBe(1)
    expect(Number.isFinite(lerpAngle(NaN, NaN, 16, 10))).toBe(true)
    expect(Number.isFinite(lerpAngle(1, 2, NaN, 10))).toBe(true)
  })
})
