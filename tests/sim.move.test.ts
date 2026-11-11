import { describe, it, expect } from 'vitest'
import { BAJUN_EAST, blocked, pathTo } from '../shared/map'
import { stepPlayer, type StepCtx } from '../shared/sim'
import { CLASSES, attackCdFor, attackRangeOf, maxHpFor } from '../shared/classes'
import {
  CENTER_X, CENTER_Y, PLAYER_R, SIM_DT, WAYPOINT_EPS,
} from '../shared/constants'
import { applyStatus } from '../shared/status'
import type { Command, PlayerState } from '../shared/types'
import { emptyEquipped } from '../shared/equip'
import { emptyStats } from '../shared/stats'

const MAP = BAJUN_EAST

function mkPlayer(over: Partial<PlayerState> = {}): PlayerState {
  const c = CLASSES.jianshi
  return {
    id: 'p1', nickname: '甲', cls: 'jianshi',
    x: CENTER_X, y: CENTER_Y, vx: 0, vy: 0, facing: 0,
    hp: maxHpFor('jianshi', 1), maxHp: maxHpFor('jianshi', 1), level: 1, exp: 0, wuzhu: 0, visited: ['cun'],
    inventory: [],
  equipped: emptyEquipped(),
  bounty: null,
  stats: emptyStats(),
  combat: 0,
  regenAcc: 0,
    moveTarget: null, path: [], targetId: null, castTarget: null, castSlot: -1,
    attackCd: 0, skillCds: [0,0,0,0,0,0,0], statuses: [], castRemain: 0,
    respawn: 0, dead: false, anim: 'idle',
    ...over,
  }
}

function mkCtx(over: Partial<StepCtx> = {}): StepCtx {
  const c = CLASSES.jianshi
  return {
    dt: SIM_DT, map: MAP, speed: c.speed,
    attackCd: attackCdFor('jianshi', 1),
    attackRange: attackRangeOf('jianshi'), rangeSlack: 0, targetPos: null,
    ...over,
  }
}

/** 第一个子步喂命令，其余子步喂 null——与真实输入流一致 */
function run(p: PlayerState, ctx: StepCtx, cmd: Command | null, times: number) {
  for (let i = 0; i < times; i++) stepPlayer(p, i === 0 ? cmd : null, ctx)
}

describe('moveTo 沿路径推进', () => {
  it('走到落点并停下，误差在 WAYPOINT_EPS 内', () => {
    const p = mkPlayer()
    const to = { x: CENTER_X + 300, y: CENTER_Y + 200 }
    run(p, mkCtx(), { type: 'moveTo', ...to }, 400)
    expect(Math.hypot(p.x - to.x, p.y - to.y)).toBeLessThanOrEqual(WAYPOINT_EPS)
    expect(p.path).toHaveLength(0)
    expect(p.moveTarget).toBeNull()
    expect(p.anim).toBe('idle')
  })

  it('收到 moveTo 的那一步就算好路径，之后不再重算', () => {
    const p = mkPlayer()
    const acts = stepPlayer(p, { type: 'moveTo', x: 90, y: 1200 }, mkCtx())
    expect(acts).toEqual([])
    expect(p.path.length).toBeGreaterThan(0)
    const snapshot = p.path.map((w) => ({ ...w }))
    stepPlayer(p, null, mkCtx())
    // 只可能因为「走到了某个 waypoint」而变短，绝不该整条换掉
    expect(p.path.length).toBeLessThanOrEqual(snapshot.length)
    if (p.path.length === snapshot.length) expect(p.path).toEqual(snapshot)
  })

  it('路径与 pathTo 的输出一致 —— 模拟层不自己发明路径', () => {
    const p = mkPlayer()
    const to = { x: 300, y: 300 }
    stepPlayer(p, { type: 'moveTo', ...to }, mkCtx())
    expect(p.path).toEqual(pathTo(MAP, CENTER_X, CENTER_Y, to.x, to.y))
  })

  it('移动中朝向跟着走向变', () => {
    const p = mkPlayer()
    run(p, mkCtx(), { type: 'moveTo', x: CENTER_X, y: CENTER_Y + 300 }, 5)
    // 正下方 = +90°（y 轴向下）
    expect(p.facing).toBeCloseTo(Math.PI / 2, 3)
  })

  it('vx/vy 是本步实际位移折算的速度，供快照与渲染用', () => {
    const p = mkPlayer()
    // 正东 300 是视线直连的（中心村东侧路口通着，竹丛在 1620 之外）
    stepPlayer(p, { type: 'moveTo', x: CENTER_X + 300, y: CENTER_Y }, mkCtx())
    expect(p.vx).toBeCloseTo(CLASSES.jianshi.speed, 3)
    expect(p.vy).toBeCloseTo(0, 6)
  })
})

describe('改道与停手', () => {
  it('中途换 moveTo 立刻改路径', () => {
    const p = mkPlayer()
    run(p, mkCtx(), { type: 'moveTo', x: CENTER_X + 400, y: CENTER_Y }, 10)
    const before = p.x
    stepPlayer(p, { type: 'moveTo', x: CENTER_X - 400, y: CENTER_Y }, mkCtx())
    run(p, mkCtx(), null, 20)
    expect(p.x).toBeLessThan(before)
  })

  it('stop 清空路径、目标与移动落点', () => {
    const p = mkPlayer({ targetId: 'm1' })
    run(p, mkCtx(), { type: 'moveTo', x: CENTER_X + 400, y: CENTER_Y }, 5)
    expect(p.path.length).toBeGreaterThan(0)
    stepPlayer(p, { type: 'stop' }, mkCtx())
    expect(p.path).toEqual([])
    expect(p.moveTarget).toBeNull()
    expect(p.targetId).toBeNull()
  })

  it('attackTarget 会顶掉正在走的 moveTo', () => {
    const p = mkPlayer()
    run(p, mkCtx(), { type: 'moveTo', x: CENTER_X + 400, y: CENTER_Y }, 3)
    stepPlayer(p, { type: 'attackTarget', id: 'm1' }, mkCtx())
    expect(p.targetId).toBe('m1')
    expect(p.moveTarget).toBeNull()
    expect(p.path).toEqual([])
  })
})

describe('减速与昏迷', () => {
  it('减速的幅度直接乘在位移上，而不再是一个布尔开关', () => {
    // 原来 slow 是布尔的（`p.slow > 0 ? SLOW_FACTOR : 1`），
    // 现在幅度由状态实例的 mag 带，所以 0.25 档与 0.5 档能分开
    const fast = mkPlayer()
    const half = mkPlayer()
    const quarter = mkPlayer()
    applyStatus(half.statuses, 'jiansu', 1, 0.5)
    applyStatus(quarter.statuses, 'jiansu', 1, 0.25)
    const cmd: Command = { type: 'moveTo', x: CENTER_X + 600, y: CENTER_Y }
    stepPlayer(fast, cmd, mkCtx())
    stepPlayer(half, cmd, mkCtx())
    stepPlayer(quarter, cmd, mkCtx())
    const d = fast.x - CENTER_X
    expect(half.x - CENTER_X).toBeCloseTo(d * 0.5, 6)
    expect(quarter.x - CENTER_X).toBeCloseTo(d * 0.25, 6)
  })

  it('昏迷时既不接命令也不移动', () => {
    const p = mkPlayer()
    applyStatus(p.statuses, 'hunmi', 1)
    const x0 = p.x
    run(p, mkCtx(), { type: 'moveTo', x: CENTER_X + 400, y: CENTER_Y }, 10)
    expect(p.x).toBe(x0)
    expect(p.path).toEqual([])
  })

  it('昏迷时即使身上还留着路径也不摆跑步姿势 —— 站着不动却跑是骗人', () => {
    const p = mkPlayer()
    const ctx = mkCtx()
    // 先起一段路径并走一步，anim 是 run
    stepPlayer(p, { type: 'moveTo', x: CENTER_X + 400, y: CENTER_Y }, ctx)
    expect(p.anim).toBe('run')
    const x0 = p.x
    // 昏迷：不能动，但路径还在（昏迷不清除路径，结束后还要接着走）
    applyStatus(p.statuses, 'hunmi', 1)
    stepPlayer(p, null, ctx)
    expect(p.vx).toBe(0)
    expect(p.x).toBe(x0)
    expect(p.anim).not.toBe('run')
  })

  it('DoT 的跳以 statusTick 吐出来，交给服务端结算', () => {
    const p = mkPlayer()
    applyStatus(p.statuses, 'zhongdu', 6, 3)
    let ticks = 0
    for (let i = 0; i < Math.round(3 / SIM_DT); i++) {
      ticks += stepPlayer(p, null, mkCtx()).filter((a) => a.type === 'statusTick').length
    }
    expect(ticks).toBe(1)
  })
})

describe('障碍与边界', () => {
  it('隔着断墙点过去，最终能到，全程不穿墙', () => {
    // 外环西侧断墙：x 120..160，y 1000..1400
    const p = mkPlayer({ x: 90, y: 1200 })
    run(p, mkCtx(), { type: 'moveTo', x: 260, y: 1200 }, 600)
    expect(p.x).toBeGreaterThan(200)
    expect(blocked(MAP, p.x, p.y, 0)).toBe(false)
  })

  it('沿路径走的每一步都不会踩进障碍', () => {
    const p = mkPlayer({ x: 300, y: 300 })
    const ctx = mkCtx()
    stepPlayer(p, { type: 'moveTo', x: 2100, y: 2100 }, ctx)
    for (let i = 0; i < 900; i++) {
      stepPlayer(p, null, ctx)
      expect(blocked(MAP, p.x, p.y, 0)).toBe(false)
    }
  })

  it('位置被塞进障碍里时下一步被推回可通行处', () => {
    // 中心村西北角块内部
    const p = mkPlayer({ x: 1088, y: 1088 })
    stepPlayer(p, null, mkCtx())
    expect(blocked(MAP, p.x, p.y, 0)).toBe(false)
  })

  it('不会走出地图，位置始终留出一个半径', () => {
    const p = mkPlayer({ x: 60, y: 60 })
    run(p, mkCtx(), { type: 'moveTo', x: -9999, y: -9999 }, 300)
    expect(p.x).toBeGreaterThanOrEqual(PLAYER_R)
    expect(p.y).toBeGreaterThanOrEqual(PLAYER_R)
    expect(p.x).toBeLessThanOrEqual(MAP.width - PLAYER_R)
    expect(p.y).toBeLessThanOrEqual(MAP.height - PLAYER_R)
  })

  it('非有限 moveTo 坐标直接忽略：保留原路径与移动落点', () => {
    const p = mkPlayer()
    stepPlayer(p, { type: 'moveTo', x: CENTER_X + 300, y: CENTER_Y }, mkCtx())
    const savedPath = p.path.map((w) => ({ ...w }))
    const savedTarget = p.moveTarget ? { ...p.moveTarget } : null
    const x0 = p.x
    for (const bad of [{ x: NaN, y: CENTER_Y }, { x: CENTER_X, y: NaN }, { x: Infinity, y: CENTER_Y }]) {
      stepPlayer(p, { type: 'moveTo', ...bad }, mkCtx())
      expect(p.moveTarget).toEqual(savedTarget)
      expect(p.path.length).toBeLessThanOrEqual(savedPath.length)
      expect(Number.isFinite(p.x)).toBe(true)
      expect(Number.isFinite(p.y)).toBe(true)
    }
    expect(p.x).toBeGreaterThan(x0)
  })
})
