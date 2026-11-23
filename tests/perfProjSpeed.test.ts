import { describe, it, expect, vi, afterEach } from 'vitest'
import { stepProjectile } from '../shared/sim'
import { BAJUN_EAST } from '../shared/map'
import type { ProjectileState } from '../shared/types'

/**
 * 性能：stepProjectile 先算了一次 speed=hypot(vx,vy)，末了又算一次
 * hypot(vx*dt, vy*dt) 来累加 traveled。dt 已由 sanitizeDt 保证 >=0，
 * 后者恒等于 speed*dt，纯粹是第二次开方。
 * 用 spy 数 Math.hypot 调用次数，不测墙上时间。
 */
afterEach(() => vi.restoreAllMocks())

function proj(over: Partial<ProjectileState> = {}): ProjectileState {
  return {
    id: 'p', kind: 'chiyanxi', x: 100, y: 100, vx: 300, vy: 400,
    radius: 6, damage: 10, ownerId: 'u', targetId: null,
    applies: [], traveled: 0, maxRange: 10000, ...over,
  } as ProjectileState
}

describe('stepProjectile 延迟非必要开方', () => {
  it('没有追踪目标时，一次步长只需开头那一次开方', () => {
    const p = proj()
    const spy = vi.spyOn(Math, 'hypot')
    const alive = stepProjectile(p, 0.05, BAJUN_EAST, null)
    expect(spy).toHaveBeenCalledTimes(1)
    expect(alive).toBe(true)
    // speed=500，0.05s 走 25px：(100+300*.05, 100+400*.05)=(115,120)
    expect(p.x).toBeCloseTo(115, 5)
    expect(p.y).toBeCloseTo(120, 5)
  })

  it('有追踪目标时仍开三次方：指向目标的 d、重定向速率、步长（逐位不变）', () => {
    const p = proj()
    const spy = vi.spyOn(Math, 'hypot')
    stepProjectile(p, 0.05, BAJUN_EAST, { x: 200, y: 100 })
    expect(spy).toHaveBeenCalledTimes(3)
  })

  it('评审给出的 ULP 场景：重定向后的 traveled 仍按旧公式现算，存活判定不翻', () => {
    const p = proj({ x: 100, y: 100, vx: 3, vy: 4, traveled: 0 })
    const dt = 0.01
    // 旧实现的步长：重定向后 vx'/vy' 的 hypot —— 与 speed*dt 差一个 ulp
    const d = Math.hypot(1, 2)
    const speed = Math.hypot(3, 4)
    const rdx = (1 / d) * speed
    const rdy = (2 / d) * speed
    const oldStep = Math.hypot(rdx * dt, rdy * dt)
    p.maxRange = oldStep
    const alive = stepProjectile(p, dt, BAJUN_EAST, { x: 101, y: 102 })
    // 旧代码这一步 traveled === maxRange 会销毁；新代码必须给出同一个结论
    expect(alive).toBe(false)
    expect(p.traveled).toBe(oldStep)
  })

  it('traveled 仍按 speed*dt 增长，到 maxRange 会销毁', () => {
    const p = proj({ traveled: 0, maxRange: 10 })
    const alive = stepProjectile(p, 0.05, BAJUN_EAST, null)
    expect(alive).toBe(false)
    expect(p.traveled).toBeGreaterThanOrEqual(10)
  })
})
