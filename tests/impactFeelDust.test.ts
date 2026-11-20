import { describe, it, expect } from 'vitest'
import { DEATH_PUFF_DUST, deathPuffDust } from '../client/render/impactFeel'

/**
 * 死亡扬尘。旧实现三团土只在原地放大再淡出（x 固定、y 不动），
 * 读起来像三块静止的烟饼。这里把节奏做成纯数据：错位/延迟/缩放/时长沿用旧值，
 * 另加一点向外、向上的位移，让尘土真的「扬起来」而不是原地涨大。
 */
describe('deathPuffDust', () => {
  it('层数与首团参数沿用旧值', () => {
    expect(DEATH_PUFF_DUST).toBe(3)
    expect(deathPuffDust(0)).toEqual({
      dx: -6, delayMs: 0, scale: 2.4, durationMs: 460, driftX: -10, riseY: 3,
    })
  })

  it('三团按 i 错位、错峰，且向外扇开、向上飘', () => {
    const a = deathPuffDust(0)
    const b = deathPuffDust(1)
    const c = deathPuffDust(2)
    expect(b.dx - a.dx).toBe(6)
    expect(c.dx - b.dx).toBe(6)
    expect(b.delayMs - a.delayMs).toBe(45)
    expect(c.delayMs - b.delayMs).toBe(45)
    // 两侧土团往外飘，中间那团不横移
    expect(a.driftX).toBeLessThan(0)
    expect(b.driftX).toBe(0)
    expect(c.driftX).toBeGreaterThan(0)
    expect(a.riseY).toBeGreaterThan(0)
    expect(c.riseY).toBeGreaterThan(a.riseY)
  })

  it('缩放/时长三团一致', () => {
    for (let i = 0; i < DEATH_PUFF_DUST; i++) {
      expect(deathPuffDust(i).scale).toBe(2.4)
      expect(deathPuffDust(i).durationMs).toBe(460)
    }
  })

  it('非有限层号退化为首团', () => {
    expect(deathPuffDust(Number.NaN)).toEqual(deathPuffDust(0))
    expect(deathPuffDust(Number.POSITIVE_INFINITY)).toEqual(deathPuffDust(0))
  })
})
