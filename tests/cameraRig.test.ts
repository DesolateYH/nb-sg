import { describe, expect, it } from 'vitest'
import { clampCameraCenter, dampStep, deadzoneTarget } from '../client/render/cameraRig'

/**
 * 镜头跟随的纯数据层。测试环境是 node，Phaser/相机对象进不来，
 * 所以跟随数学全部抽成这里的纯函数，画法交给 scripts/shot.mjs 与代码审查。
 */
describe('dampStep — 帧率无关的指数阻尼跟随', () => {
  it('dt 为 0 时停在原地', () => {
    expect(dampStep(10, 100, 9, 0)).toBe(10)
  })

  it('lambda 为 0 时不跟随', () => {
    expect(dampStep(10, 100, 0, 0.016)).toBe(10)
  })

  it('单步按 1-exp(-lambda*dt) 的比例逼近目标', () => {
    const got = dampStep(0, 100, 10, 0.1)
    expect(got).toBeCloseTo(100 * (1 - Math.exp(-1)), 6)
  })

  it('多帧小步与一帧大步收敛到同一位置（与帧率无关）', () => {
    let small = 0
    for (let i = 0; i < 60; i++) small = dampStep(small, 200, 8, 1 / 60)
    const big = dampStep(0, 200, 8, 1)
    expect(small).toBeCloseTo(big, 6)
  })

  it('永远不越过目标（单调逼近）', () => {
    let x = 0
    for (let i = 0; i < 100; i++) {
      x = dampStep(x, 50, 12, 0.016)
      expect(x).toBeLessThan(50)
      expect(x).toBeGreaterThanOrEqual(0)
    }
  })

  it('大 dt 直接收敛到目标', () => {
    expect(dampStep(0, 30, 20, 5)).toBeCloseTo(30, 6)
  })

  it('非有限入参退化成有限值，不把 NaN 传下去', () => {
    expect(Number.isFinite(dampStep(NaN, 100, 9, 0.016))).toBe(true)
    expect(Number.isFinite(dampStep(0, Infinity, 9, 0.016))).toBe(true)
    expect(Number.isFinite(dampStep(0, 100, NaN, 0.016))).toBe(true)
    expect(Number.isFinite(dampStep(0, 100, 9, NaN))).toBe(true)
  })

  it('负 dt 视为 0', () => {
    expect(dampStep(10, 100, 9, -1)).toBe(10)
  })
})

describe('clampCameraCenter — 视口边界钳制（投影空间）', () => {
  const bounds = { x: -200, y: -120, w: 10000, h: 6000 }
  const view = { width: 1280, height: 720, zoom: 1 }

  it('中心在安全区内时原样返回', () => {
    expect(clampCameraCenter(5000, 3000, bounds, view)).toEqual({ x: 5000, y: 3000 })
  })

  it('贴左上边界时留出半个视口', () => {
    expect(clampCameraCenter(-9999, -9999, bounds, view)).toEqual({ x: 440, y: 240 })
  })

  it('贴右下边界时留出半个视口', () => {
    expect(clampCameraCenter(99999, 99999, bounds, view)).toEqual({ x: 9160, y: 5520 })
  })

  it('zoom>1 时半视口更小，能贴得更近', () => {
    expect(clampCameraCenter(-9999, -9999, bounds, { ...view, zoom: 2 }))
      .toEqual({ x: 120, y: 60 })
  })

  it('视口比边界还大时停在边界中心', () => {
    const big = { width: 50000, height: 50000, zoom: 1 }
    expect(clampCameraCenter(-9999, 99999, bounds, big))
      .toEqual({ x: 4800, y: 2880 })
  })

  it('x/y 各自独立钳制，互不串扰', () => {
    const got = clampCameraCenter(-9999, 3000, bounds, view)
    expect(got.x).toBe(440)
    expect(got.y).toBe(3000)
  })

  it('非有限中心 / 边界 / 视口都退化成有限值', () => {
    const r = clampCameraCenter(NaN, Infinity, { x: NaN, y: 0, w: Infinity, h: 6000 },
      { width: NaN, height: 720, zoom: 0 })
    expect(Number.isFinite(r.x) && Number.isFinite(r.y)).toBe(true)
  })
})

describe('deadzoneTarget — 死区过滤细碎抖动', () => {
  it('角色在中心死区内时目标维持镜头中心（镜头不动）', () => {
    expect(deadzoneTarget(1050, 370, 1000, 350, 90, 70)).toEqual({ x: 1000, y: 350 })
  })

  it('正好压在死区边界上仍不动', () => {
    expect(deadzoneTarget(1090, 420, 1000, 350, 90, 70)).toEqual({ x: 1000, y: 350 })
  })

  it('冲出右边界时目标停在角色左方 halfW 处', () => {
    expect(deadzoneTarget(1200, 350, 1000, 350, 90, 70)).toEqual({ x: 1110, y: 350 })
  })

  it('冲出左边界时目标停在角色右方 halfW 处', () => {
    expect(deadzoneTarget(800, 350, 1000, 350, 90, 70)).toEqual({ x: 890, y: 350 })
  })

  it('x/y 各自独立判断', () => {
    expect(deadzoneTarget(1200, 370, 1000, 350, 90, 70)).toEqual({ x: 1110, y: 350 })
  })

  it('非有限入参退化为有限值，不把 NaN 传给阻尼', () => {
    const r = deadzoneTarget(NaN, Infinity, NaN, 350, NaN, -5)
    expect(Number.isFinite(r.x) && Number.isFinite(r.y)).toBe(true)
  })
})
