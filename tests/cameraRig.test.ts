import { describe, expect, it } from 'vitest'
import {
  cameraStep, clampCameraCenter, dampStep, deadzoneTarget, frameVelocity,
  lookAheadOffset, lockFramingOffset, shakeForHit, shakeOverlap,
  type RigConfig, type RigState,
} from '../client/render/cameraRig'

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

  it('极端有限边界 + 极小 zoom 相加溢出时仍返回有限值', () => {
    // zoom 极小 → half=Infinity → 走"视口大于边界"分支；lo+size/2 在这里溢出成 Infinity
    const r = clampCameraCenter(1e308, 1e308,
      { x: 1.7e308, y: 1.7e308, w: 1.7e308, h: 1.7e308 },
      { width: 1, height: 1, zoom: 1e-320 })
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

describe('lookAheadOffset — 朝移动方向的前瞻', () => {
  it('静止时不前瞻', () => {
    expect(lookAheadOffset(0, 0, 130, 260)).toEqual({ x: 0, y: 0 })
  })

  it('速度到参考值时给出完整前瞻', () => {
    const r = lookAheadOffset(260, 0, 130, 260)
    expect(r.x).toBeCloseTo(130, 6)
    expect(r.y).toBeCloseTo(0, 6)
  })

  it('超过参考速度时前瞻封顶，不会无限拉远', () => {
    expect(lookAheadOffset(2000, 0, 130, 260).x).toBeCloseTo(130, 6)
  })

  it('半速给出一半前瞻', () => {
    expect(lookAheadOffset(130, 0, 130, 260).x).toBeCloseTo(65, 6)
  })

  it('斜向移动方向正确且模长仍封顶', () => {
    const s = 260 / Math.SQRT2
    const r = lookAheadOffset(s, s, 130, 260)
    expect(r.x).toBeCloseTo(130 / Math.SQRT2, 5)
    expect(r.y).toBeCloseTo(130 / Math.SQRT2, 5)
    expect(Math.hypot(r.x, r.y)).toBeCloseTo(130, 5)
  })

  it('反向移动前瞻也反向', () => {
    expect(lookAheadOffset(-260, 0, 130, 260).x).toBeCloseTo(-130, 6)
  })

  it('非有限速度 / 非法上限都退化为 0', () => {
    expect(lookAheadOffset(NaN, 100, 130, 260)).toEqual({ x: 0, y: 0 })
    expect(lookAheadOffset(100, Infinity, 130, 260)).toEqual({ x: 0, y: 0 })
    expect(lookAheadOffset(100, 0, NaN, 260)).toEqual({ x: 0, y: 0 })
    expect(lookAheadOffset(100, 0, 130, 0)).toEqual({ x: 0, y: 0 })
  })
})

describe('frameVelocity — 前瞻测速必须用真实帧间隔', () => {
  it('100ms 走 13px 就是 130px/s（不能拿夹过的 50ms 去除）', () => {
    expect(frameVelocity(1013, 1000, 100)).toBeCloseTo(130, 6)
  })

  it('16ms 走 4px 约 250px/s', () => {
    expect(frameVelocity(1004, 1000, 16)).toBeCloseTo(250, 6)
  })

  it('1fps 下一帧走 130px 仍是 130px/s，不因慢帧爆表', () => {
    expect(frameVelocity(1130, 1000, 1000)).toBeCloseTo(130, 6)
  })

  it('零 / 负 / 非有限帧间隔返回 0', () => {
    expect(frameVelocity(1013, 1000, 0)).toBe(0)
    expect(frameVelocity(1013, 1000, -16)).toBe(0)
    expect(frameVelocity(1013, 1000, NaN)).toBe(0)
  })

  it('非有限位置退化为 0 速度，不传播 NaN', () => {
    expect(frameVelocity(NaN, 1000, 16)).toBe(0)
    expect(frameVelocity(1013, Infinity, 16)).toBe(0)
  })
})

describe('shakeForHit — 受击震屏强度曲线', () => {
  it('轻击（<25）保持原来的 90ms / 0.003', () => {
    expect(shakeForHit(10)).toEqual({ durationMs: 90, intensity: 0.003 })
    expect(shakeForHit(24)).toEqual({ durationMs: 90, intensity: 0.003 })
  })

  it('伤害 25 恰好是重击起点，仍是原来的 150ms / 0.006', () => {
    expect(shakeForHit(25)).toEqual({ durationMs: 150, intensity: 0.006 })
  })

  it('重击随伤害平滑增强', () => {
    const mid = shakeForHit(50)
    expect(mid.durationMs).toBeGreaterThan(150)
    expect(mid.intensity).toBeGreaterThan(0.006)
    expect(mid.durationMs).toBeLessThan(200)
    expect(mid.intensity).toBeLessThan(0.009)
  })

  it('伤害 100 到达上限，再高也不加强', () => {
    expect(shakeForHit(100)).toEqual({ durationMs: 200, intensity: 0.009 })
    expect(shakeForHit(10000)).toEqual(shakeForHit(100))
  })

  it('非有限 / 负伤害退化为轻击', () => {
    expect(shakeForHit(NaN)).toEqual({ durationMs: 90, intensity: 0.003 })
    expect(shakeForHit(Infinity)).toEqual({ durationMs: 90, intensity: 0.003 })
    expect(shakeForHit(-5)).toEqual({ durationMs: 90, intensity: 0.003 })
  })

  it('重击线可自定义', () => {
    expect(shakeForHit(15, 10)).toEqual(shakeForHit(30, 25))
  })
})

describe('cameraStep — 整条跟随管线合成一步', () => {
  const cfg: RigConfig = {
    followLambda: 9, deadzoneX: 90, deadzoneY: 70,
    lookMax: 130, lookRef: 260, lookLambda: 6,
    bounds: { x: -200, y: -120, w: 10000, h: 6000 },
    view: { width: 1280, height: 720, zoom: 1 },
  }
  const fresh = (): RigState => ({
    camX: 0, camY: 0, lookX: 0, lookY: 0,
    lastVelX: 0, lastVelY: 0, ready: false,
  })

  it('首帧直接吸附到角色并钳进边界，前瞻归零', () => {
    // 视口 1280 宽、边界从 -200 起：合法中心下界是 440，取界内点才不会被钳动
    const next = cameraStep(fresh(), 1000, 500, 1000, 500, 16, cfg)
    expect(next).toEqual({
      camX: 1000, camY: 500, lookX: 0, lookY: 0,
      lastVelX: 1000, lastVelY: 500, ready: true,
    })
  })

  it('首帧落点在界外时也钳住', () => {
    const next = cameraStep(fresh(), -9999, -9999, -9999, -9999, 16, cfg)
    expect(next.camX).toBeGreaterThanOrEqual(440)
    expect(next.camY).toBeGreaterThanOrEqual(240)
    expect(next.ready).toBe(true)
  })

  it('静止且已在死区内时镜头完全不动', () => {
    const s: RigState = {
      camX: 1000, camY: 500, lookX: 0, lookY: 0,
      lastVelX: 1000, lastVelY: 500, ready: true,
    }
    const next = cameraStep(s, 1000, 500, 1000, 500, 16, cfg)
    expect(next.camX).toBe(1000)
    expect(next.camY).toBe(500)
    expect(next.lookX).toBe(0)
  })

  it('快速移动时前瞻让镜头比无前瞻多走一截', () => {
    const s: RigState = {
      camX: 1000, camY: 500, lookX: 0, lookY: 0,
      lastVelX: 1000, lastVelY: 500, ready: true,
    }
    // 100ms 内视觉位置前进 200px：速度 2000px/s，前瞻顶到 130px
    const withLook = cameraStep(s, 1200, 500, 1200, 500, 100, cfg)
    const noLook = cameraStep(s, 1200, 500, 1200, 500, 100,
      { ...cfg, lookMax: 0 })
    expect(withLook.lookX).toBeGreaterThan(0)
    expect(withLook.camX).toBeGreaterThan(noLook.camX)
  })

  it('锁敌构图偏移不被死区吞掉', () => {
    const s: RigState = {
      camX: 1000, camY: 500, lookX: 0, lookY: 0,
      lastVelX: 1000, lastVelY: 500, ready: true,
    }
    // 静止、在死区内：70px 的构图偏移若混进 visX 会被死区判为"没出界"而丢弃
    const next = cameraStep(s, 1000, 500, 1000, 500, 16, cfg, { x: 70, y: 0 })
    expect(next.camX).toBeGreaterThan(1000)
    expect(next.camY).toBe(500)
  })

  it('不修改传入的 state（返回全新对象）', () => {
    const s: RigState = {
      camX: 1000, camY: 500, lookX: 0, lookY: 0,
      lastVelX: 1000, lastVelY: 500, ready: true,
    }
    const snapshot = { ...s }
    cameraStep(s, 1200, 500, 1200, 500, 100, cfg)
    expect(s).toEqual(snapshot)
  })

  it('非有限入参不产生非有限状态', () => {
    const next = cameraStep(fresh(), NaN, Infinity, NaN, -Infinity, NaN, cfg)
    for (const v of [
      next.camX, next.camY, next.lookX, next.lookY, next.lastVelX, next.lastVelY,
    ]) expect(Number.isFinite(v)).toBe(true)
  })
})

describe('lockFramingOffset — 锁敌时兼顾目标构图', () => {
  it('目标还在舒适区内时不偏镜头', () => {
    expect(lockFramingOffset(100, 40, 640, 360)).toEqual({ x: 0, y: 0 })
  })

  it('目标快出右边界时向右偏一半溢出量', () => {
    // 半视口 640 - 留白 80 = 560；dx=700 溢出 140，各承担 70
    expect(lockFramingOffset(700, 0, 640, 360)).toEqual({ x: 70, y: 0 })
  })

  it('目标在左边时偏移也向左', () => {
    expect(lockFramingOffset(-700, 0, 640, 360)).toEqual({ x: -70, y: 0 })
  })

  it('目标很远时偏移封顶，不会把角色挤到屏幕边', () => {
    expect(lockFramingOffset(5000, 5000, 640, 360)).toEqual({ x: 140, y: 140 })
  })

  it('x/y 各自独立', () => {
    expect(lockFramingOffset(700, 40, 640, 360)).toEqual({ x: 70, y: 0 })
  })

  it('非有限 / 非法尺寸退化为 0，不产生 NaN', () => {
    expect(lockFramingOffset(NaN, 100, 640, 360)).toEqual({ x: 0, y: 0 })
    expect(lockFramingOffset(700, Infinity, 640, 360)).toEqual({ x: 0, y: 0 })
    expect(lockFramingOffset(700, 0, NaN, 360)).toEqual({ x: 0, y: 0 })
    expect(lockFramingOffset(700, 0, -1, 360)).toEqual({ x: 0, y: 0 })
  })
})

describe('shakeOverlap — 连击震屏衰减', () => {
  it('第一次震屏（上次在很久以前）给满强度', () => {
    expect(shakeOverlap(1000, -1000, 0.006)).toBeCloseTo(0.006, 6)
  })

  it('紧接着的第二下只有 30% 强度', () => {
    expect(shakeOverlap(1000, 1000, 0.006)).toBeCloseTo(0.0018, 6)
  })

  it('间隔过半时强度介于 30% 与满值之间', () => {
    const got = shakeOverlap(1000, 870, 0.006)
    expect(got).toBeGreaterThan(0.0018)
    expect(got).toBeLessThan(0.006)
  })

  it('到达冷却窗口后恢复满强度', () => {
    expect(shakeOverlap(1000, 740, 0.006)).toBeCloseTo(0.006, 6)
  })

  it('负间隔（时钟倒退）按最重衰减处理，不放大', () => {
    expect(shakeOverlap(1000, 1100, 0.006)).toBeCloseTo(0.0018, 6)
  })

  it('非有限入参退化为 0，不产生 NaN', () => {
    expect(shakeOverlap(NaN, 1000, 0.006)).toBe(0)
    expect(shakeOverlap(1000, Infinity, 0.006)).toBe(0)
    expect(shakeOverlap(1000, 0, NaN)).toBe(0)
    expect(shakeOverlap(1000, 0, 0.006, NaN)).toBe(0)
  })
})
