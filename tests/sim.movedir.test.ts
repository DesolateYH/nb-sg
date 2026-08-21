import { describe, it, expect } from 'vitest'
import { BAJUN_EAST, blocked } from '../shared/map'
import { dirVector, quantizeDir, stepPlayer, type StepCtx } from '../shared/sim'
import { CLASSES, attackCdFor, attackRangeOf, maxHpFor } from '../shared/classes'
import { CENTER_X, CENTER_Y, PLAYER_R, SIM_DT, SLOW_FACTOR } from '../shared/constants'
import type { Command, PlayerState } from '../shared/types'

const MAP = BAJUN_EAST

function mkPlayer(over: Partial<PlayerState> = {}): PlayerState {
  const c = CLASSES.jianshi
  return {
    id: 'p1', nickname: '甲', cls: 'jianshi',
    x: CENTER_X, y: CENTER_Y, vx: 0, vy: 0, facing: 0,
    hp: maxHpFor('jianshi', 1), maxHp: maxHpFor('jianshi', 1), level: 1, exp: 0, wuzhu: 0,
    hasSkill: false, inventory: [],
    moveTarget: null, path: [], moveDir: null, targetId: null, castTarget: null,
    attackCd: 0, skillCd: 0, stun: 0, slow: 0, castRemain: 0,
    respawn: 0, dead: false, anim: 'idle',
    ...over,
  }
}

function mkCtx(over: Partial<StepCtx> = {}): StepCtx {
  const c = CLASSES.jianshi
  return {
    dt: SIM_DT, map: MAP, speed: c.speed,
    attackCd: attackCdFor('jianshi', 1), skillCd: c.skillCd, castTime: 0,
    attackRange: attackRangeOf('jianshi'), targetPos: null,
    ...over,
  }
}

/** 第一个子步喂命令，其余喂 null —— 与真实输入流一致 */
function run(p: PlayerState, ctx: StepCtx, cmd: Command | null, times: number): void {
  for (let i = 0; i < times; i++) stepPlayer(p, i === 0 ? cmd : null, ctx)
}

describe('方向量化', () => {
  it('四个正方向映到 0 / 64 / 128 / 192', () => {
    expect(quantizeDir(1, 0)).toBe(0)     // 正右
    expect(quantizeDir(0, 1)).toBe(64)    // 正下（y 轴向下）
    expect(quantizeDir(-1, 0)).toBe(128)  // 正左
    expect(quantizeDir(0, -1)).toBe(192)  // 正上
  })

  it('输出恒在 0..255，负角与回绕都被 & 255 收进来', () => {
    for (let deg = -720; deg <= 720; deg += 7) {
      const a = (deg * Math.PI) / 180
      const d = quantizeDir(Math.cos(a), Math.sin(a))
      expect(Number.isInteger(d)).toBe(true)
      expect(d).toBeGreaterThanOrEqual(0)
      expect(d).toBeLessThanOrEqual(255)
    }
  })

  it('同一个整数两次反量化逐位相同 —— 这是两端不发散的前提', () => {
    for (let d = 0; d < 256; d++) {
      const a = dirVector(d)
      const b = dirVector(d)
      expect(a.ux).toBe(b.ux)
      expect(a.uy).toBe(b.uy)
    }
  })

  it('反量化出的是单位向量', () => {
    for (let d = 0; d < 256; d++) {
      const { ux, uy } = dirVector(d)
      expect(Math.hypot(ux, uy)).toBeCloseTo(1, 12)
    }
  })
})

describe('moveDir 移动', () => {
  it('朝正右按住摇杆，位移等于速度乘时间', () => {
    const p = mkPlayer()
    run(p, mkCtx(), { type: 'moveDir', dir: 0 }, 10)
    expect(p.x - CENTER_X).toBeCloseTo(CLASSES.jianshi.speed * SIM_DT * 10, 6)
    expect(p.y).toBeCloseTo(CENTER_Y, 6)
    expect(p.anim).toBe('run')
  })

  it('松手（stop）就停，moveDir 清空', () => {
    const p = mkPlayer()
    run(p, mkCtx(), { type: 'moveDir', dir: 0 }, 10)
    stepPlayer(p, { type: 'stop' }, mkCtx())
    const x = p.x
    run(p, mkCtx(), null, 20)
    expect(p.moveDir).toBeNull()
    expect(p.x).toBe(x)
  })

  it('减速时一个子步的位移正好减半', () => {
    const fast = mkPlayer()
    const slow = mkPlayer({ slow: 1 })
    const cmd: Command = { type: 'moveDir', dir: 0 }
    stepPlayer(fast, cmd, mkCtx())
    stepPlayer(slow, cmd, mkCtx())
    expect(slow.x - CENTER_X).toBeCloseTo((fast.x - CENTER_X) * SLOW_FACTOR, 6)
  })

  it('昏迷时既不接命令也不移动', () => {
    const p = mkPlayer({ stun: 1 })
    run(p, mkCtx(), { type: 'moveDir', dir: 0 }, 10)
    expect(p.x).toBe(CENTER_X)
    expect(p.moveDir).toBeNull()
  })

  it('蓄气中不移动 —— 摇杆按着也一样', () => {
    const p = mkPlayer({ moveDir: 0, castRemain: 0.5 })
    run(p, mkCtx({ castTime: 0.6 }), null, 10)
    expect(p.x).toBe(CENTER_X)
  })

  it('朝向跟着实际位移走', () => {
    const p = mkPlayer()
    run(p, mkCtx(), { type: 'moveDir', dir: 64 }, 5) // 正下
    expect(p.facing).toBeCloseTo(Math.PI / 2, 3)
  })

  it('vx/vy 是本步实际位移折算的速度', () => {
    const p = mkPlayer()
    stepPlayer(p, { type: 'moveDir', dir: 0 }, mkCtx())
    expect(p.vx).toBeCloseTo(CLASSES.jianshi.speed, 3)
    expect(p.vy).toBeCloseTo(0, 6)
  })
})

describe('moveDir 与 path 互斥', () => {
  it('moveDir 顶掉正在走的 moveTo', () => {
    const p = mkPlayer()
    run(p, mkCtx(), { type: 'moveTo', x: CENTER_X + 400, y: CENTER_Y }, 5)
    expect(p.path.length).toBeGreaterThan(0)
    stepPlayer(p, { type: 'moveDir', dir: 192 }, mkCtx())
    expect(p.path).toEqual([])
    expect(p.moveTarget).toBeNull()
    expect(p.moveDir).toBe(192)
  })

  it('moveTo 顶掉正在按的摇杆', () => {
    const p = mkPlayer()
    run(p, mkCtx(), { type: 'moveDir', dir: 0 }, 5)
    stepPlayer(p, { type: 'moveTo', x: CENTER_X, y: CENTER_Y + 300 }, mkCtx())
    expect(p.moveDir).toBeNull()
    expect(p.path.length).toBeGreaterThan(0)
  })

  it('attackTarget 也清摇杆', () => {
    const p = mkPlayer()
    run(p, mkCtx(), { type: 'moveDir', dir: 0 }, 5)
    stepPlayer(p, { type: 'attackTarget', id: 'm1' }, mkCtx())
    expect(p.moveDir).toBeNull()
  })

  it('放技能不打断摇杆 —— 边跑边放', () => {
    const p = mkPlayer({ hasSkill: true })
    run(p, mkCtx(), { type: 'moveDir', dir: 0 }, 5)
    const x = p.x
    stepPlayer(p, { type: 'cast' }, mkCtx())
    expect(p.moveDir).toBe(0)
    expect(p.x).toBeGreaterThan(x)
  })
})

describe('摇杆按住时不自动追击', () => {
  it('目标在射程外也不寻路，位置只由摇杆决定', () => {
    const far = { x: CENTER_X + 600, y: CENTER_Y }
    const p = mkPlayer({ targetId: 'm1' })
    run(p, mkCtx({ targetPos: far }), { type: 'moveDir', dir: 128 }, 30)
    // 摇杆指正左，目标在正右 —— 追击若生效，x 会变大
    expect(p.x).toBeLessThan(CENTER_X)
    expect(p.path).toEqual([])
  })

  it('松手后退回追击逻辑', () => {
    const far = { x: CENTER_X + 600, y: CENTER_Y }
    const p = mkPlayer({ targetId: 'm1' })
    run(p, mkCtx({ targetPos: far }), { type: 'moveDir', dir: 128 }, 10)
    // stop 会清 targetId，所以重新锁一次再看追击有没有恢复
    stepPlayer(p, { type: 'stop' }, mkCtx({ targetPos: far }))
    stepPlayer(p, { type: 'attackTarget', id: 'm1' }, mkCtx({ targetPos: far }))
    run(p, mkCtx({ targetPos: far }), null, 5)
    expect(p.path.length).toBeGreaterThan(0)
  })

  it('摇杆按住时进了射程仍会自动出手', () => {
    const near = { x: CENTER_X + 40, y: CENTER_Y }
    const p = mkPlayer({ targetId: 'm1' })
    const acts = stepPlayer(p, { type: 'moveDir', dir: 0 }, mkCtx({ targetPos: near }))
    expect(acts).toEqual([{ type: 'attack' }])
  })
})

describe('撞墙', () => {
  it('正对墙推不进去，位置始终可通行', () => {
    // 中心村西北角块在 x 1088 附近，从东侧朝西推
    const p = mkPlayer({ x: 1200, y: 1100 })
    for (let i = 0; i < 300; i++) {
      stepPlayer(p, i === 0 ? { type: 'moveDir', dir: 128 } : null, mkCtx())
      expect(blocked(MAP, p.x, p.y, 0)).toBe(false)
    }
  })

  it('斜着顶墙会沿墙滑，而不是卡死不动', () => {
    // 外环西侧断墙 x 120..160, y 1000..1400。站在墙东侧，朝西偏北推
    const p = mkPlayer({ x: 200, y: 1200 })
    const y0 = p.y
    run(p, mkCtx(), { type: 'moveDir', dir: 160 }, 60)
    expect(blocked(MAP, p.x, p.y, 0)).toBe(false)
    expect(p.y).toBeLessThan(y0 - 10) // 纵向滑动确实发生了
  })

  it('单步位移不超过一个子步的最大位移 —— settle 没有在瞬移', () => {
    const p = mkPlayer({ x: 200, y: 1200 })
    const maxStep = CLASSES.jianshi.speed * SIM_DT + 1e-6
    stepPlayer(p, { type: 'moveDir', dir: 160 }, mkCtx())
    for (let i = 0; i < 200; i++) {
      const x0 = p.x
      const y0 = p.y
      stepPlayer(p, null, mkCtx())
      expect(Math.hypot(p.x - x0, p.y - y0)).toBeLessThanOrEqual(maxStep)
    }
  })

  it('不会走出地图，位置始终留出一个半径', () => {
    const p = mkPlayer({ x: 60, y: 60 })
    run(p, mkCtx(), { type: 'moveDir', dir: 128 }, 300)
    expect(p.x).toBeGreaterThanOrEqual(PLAYER_R)
    run(p, mkCtx(), { type: 'moveDir', dir: 192 }, 300)
    expect(p.y).toBeGreaterThanOrEqual(PLAYER_R)
  })

  it('绕整整一圈方向，每一步都不踩进障碍', () => {
    for (let dir = 0; dir < 256; dir += 8) {
      const p = mkPlayer({ x: 1200, y: 1100 })
      run(p, mkCtx(), { type: 'moveDir', dir }, 120)
      expect(blocked(MAP, p.x, p.y, 0)).toBe(false)
    }
  })
})

describe('死亡与复活', () => {
  it('死亡时清掉摇杆方向，复活后不会自己往外跑', () => {
    const p = mkPlayer({ moveDir: 0, dead: true, respawn: SIM_DT })
    stepPlayer(p, null, mkCtx())
    expect(p.moveDir).toBeNull()
    expect(p.dead).toBe(false)
    const x = p.x
    run(p, mkCtx(), null, 10)
    expect(p.x).toBe(x)
  })
})
