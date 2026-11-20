import { describe, expect, it } from 'vitest'
import { slideMove } from '../shared/collisionSlide'

/** 一个以 (50,50) 为中心、半径 10 的圆形障碍 */
const blocked = (x: number, y: number): boolean => Math.hypot(x - 50, y - 50) < 10

describe('slideMove — 轴分离碰撞滑动', () => {
  it('无障碍时整段位移一次走完', () => {
    expect(slideMove({ x: 0, y: 0 }, { x: 5, y: 3 }, blocked)).toEqual({ x: 5, y: 3 })
  })

  it('正面撞障碍且两轴都被挡时停在原地', () => {
    // 从 (50,35) 向圆心走 20：终点 (50,55) 在障碍内；
    // x 单轴没变化、y 单轴仍在障碍内 —— 原地不动
    const out = slideMove({ x: 50, y: 35 }, { x: 0, y: 20 }, blocked)
    expect(out).toEqual({ x: 50, y: 35 })
  })

  it('斜向撞墙时沿可通行的那一轴滑过去', () => {
    // 从 (35,50) 走 (20,5)：终点 (55,55) 在障碍内；x 单轴 (55,50) 也在；
    // y 单轴 (35,55) 可通行 —— 应沿 y 滑
    const out = slideMove({ x: 35, y: 50 }, { x: 20, y: 5 }, blocked)
    expect(out.x).toBeCloseTo(35, 6)
    expect(out.y).toBeCloseTo(55, 6)
  })

  it('x 单轴可通、y 单轴被挡时沿 x 滑', () => {
    // 从 (45,35) 走 (10,20)：终点 (55,55) 在障碍内；x 单轴 (55,35) 可通；
    // y 单轴 (45,55) 在障碍内 —— 保留 x、丢掉 y
    const out = slideMove({ x: 45, y: 35 }, { x: 10, y: 20 }, blocked)
    expect(out.x).toBeCloseTo(55, 6)
    expect(out.y).toBeCloseTo(35, 6)
  })

  it('零位移保持原地', () => {
    expect(slideMove({ x: 3, y: 4 }, { x: 0, y: 0 }, blocked)).toEqual({ x: 3, y: 4 })
  })

  it('非有限坐标/位移退到起点（起点坏退原点）', () => {
    expect(slideMove({ x: NaN, y: 4 }, { x: 1, y: 0 }, blocked)).toEqual({ x: 0, y: 0 })
    expect(slideMove({ x: 3, y: 4 }, { x: Infinity, y: 0 }, blocked)).toEqual({ x: 3, y: 4 })
  })

  it('返回新对象，不复用入参', () => {
    const src = { x: 0, y: 0 }
    const out = slideMove(src, { x: 5, y: 3 }, blocked)
    out.x = 999
    expect(src.x).toBe(0)
  })
})
