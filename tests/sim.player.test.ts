import { describe, it, expect } from 'vitest'
import { BAJUN_EAST } from '../shared/map'
import { clonePlayer, stepPlayer, type StepCtx } from '../shared/sim'
import { CLASSES, attackCdFor, attackRangeOf, castTimeOf, maxHpFor } from '../shared/classes'
import {
  CENTER_X, CENTER_Y, MOB_R, PLAYER_R, PLAYER_RESPAWN_S, SIM_DT,
} from '../shared/constants'
import { applyStatus } from '../shared/status'
import type { ClassId, Command, PlayerState } from '../shared/types'

function mkPlayer(cls: ClassId = 'jianshi', over: Partial<PlayerState> = {}): PlayerState {
  const c = CLASSES[cls]
  return {
    id: 'p1', nickname: '甲', cls,
    x: CENTER_X, y: CENTER_Y, vx: 0, vy: 0, facing: 0,
    hp: maxHpFor(cls, 1), maxHp: maxHpFor(cls, 1), level: 1, exp: 0, wuzhu: 0,
    hasSkill: false, inventory: [],
    moveTarget: null, path: [], targetId: null, castTarget: null,
    attackCd: 0, skillCd: 0, statuses: [], castRemain: 0,
    respawn: 0, dead: false, anim: 'idle',
    ...over,
  }
}

function mkCtx(cls: ClassId = 'jianshi', over: Partial<StepCtx> = {}): StepCtx {
  const c = CLASSES[cls]
  return {
    dt: SIM_DT, map: BAJUN_EAST, speed: c.speed,
    attackCd: attackCdFor(cls, 1), skillCd: c.skillCd,
    castTime: castTimeOf(cls), attackRange: attackRangeOf(cls),
    targetPos: null,
    ...over,
  }
}

function run(p: PlayerState, ctx: StepCtx, cmd: Command | null, times = 1) {
  const out = []
  for (let i = 0; i < times; i++) out.push(...stepPlayer(p, i === 0 ? cmd : null, ctx))
  return out
}

describe('定时器', () => {
  it('按 dt 递减且不会变负', () => {
    const p = mkPlayer('jianshi')
    p.attackCd = SIM_DT * 1.5
    p.skillCd = SIM_DT * 0.5
    run(p, mkCtx(), null, 3)
    expect(p.attackCd).toBe(0)
    expect(p.skillCd).toBe(0)
  })

  it('状态到期后从列表里移除', () => {
    const p = mkPlayer('jianshi')
    applyStatus(p.statuses, 'hunmi', SIM_DT * 1.5)
    applyStatus(p.statuses, 'jiansu', SIM_DT * 0.5, 0.5)
    run(p, mkCtx(), null, 3)
    expect(p.statuses).toEqual([])
  })
})

describe('死亡与复活', () => {
  it('死亡时不响应任何命令，且清空路径与锁定', () => {
    const p = mkPlayer('jianshi', {
      dead: true, respawn: PLAYER_RESPAWN_S,
      targetId: 'm1', path: [{ x: 1, y: 1 }], moveTarget: { x: 1, y: 1 },
    })
    const x0 = p.x
    expect(run(p, mkCtx(), { type: 'moveTo', x: 500, y: 500 }, 6)).toEqual([])
    expect(p.x).toBe(x0)
    expect(p.path).toEqual([])
    expect(p.targetId).toBeNull()
    expect(p.moveTarget).toBeNull()
    expect(p.respawn).toBeLessThan(PLAYER_RESPAWN_S)
  })

  it('倒计时走完在中心村满血复活', () => {
    const p = mkPlayer('jianshi', {
      x: 300, y: 300, hp: 0, dead: true, respawn: PLAYER_RESPAWN_S,
    })
    run(p, mkCtx(), null, Math.ceil(PLAYER_RESPAWN_S / SIM_DT) + 2)
    expect(p.dead).toBe(false)
    expect(p.hp).toBe(p.maxHp)
    expect(p.x).toBe(CENTER_X)
    expect(p.y).toBe(CENTER_Y)
  })
})

describe('普攻：锁定目标 + 射程判定', () => {
  const range = attackRangeOf('jianshi')

  it('目标进射程且 CD 为 0 时出手，并进入 CD', () => {
    const p = mkPlayer('jianshi', { targetId: 'm1' })
    const targetPos = { x: CENTER_X + range, y: CENTER_Y }
    const acts = run(p, mkCtx('jianshi', { targetPos }), null)
    expect(acts).toEqual([{ type: 'attack' }])
    expect(p.attackCd).toBeCloseTo(attackCdFor('jianshi', 1), 6)
    expect(p.anim).toBe('attack')
  })

  it('出手时朝向转向目标', () => {
    const p = mkPlayer('jianshi', { targetId: 'm1' })
    const targetPos = { x: CENTER_X, y: CENTER_Y - range }
    run(p, mkCtx('jianshi', { targetPos }), null)
    expect(p.facing).toBeCloseTo(-Math.PI / 2, 3)
  })

  it('CD 未走完不会连击', () => {
    const p = mkPlayer('jianshi', { targetId: 'm1' })
    const ctx = mkCtx('jianshi', { targetPos: { x: CENTER_X + range, y: CENTER_Y } })
    run(p, ctx, null)
    expect(run(p, ctx, null, 2)).toEqual([])
  })

  it('目标超出射程时不出手，改为朝它走', () => {
    const p = mkPlayer('jianshi', { targetId: 'm1' })
    const far = { x: CENTER_X + 600, y: CENTER_Y }
    const acts = run(p, mkCtx('jianshi', { targetPos: far }), null)
    expect(acts).toEqual([])
    expect(p.path.length).toBeGreaterThan(0)
    expect(p.anim).toBe('run')
  })

  it('追到射程内就停下改为出手', () => {
    const p = mkPlayer('jianshi', { targetId: 'm1' })
    const target = { x: CENTER_X + 500, y: CENTER_Y }
    const ctx = mkCtx('jianshi', { targetPos: target })
    let attacked = 0
    for (let i = 0; i < 400; i++) attacked += stepPlayer(p, null, ctx).length
    expect(attacked).toBeGreaterThan(0)
    expect(p.path).toEqual([])
    expect(Math.hypot(target.x - p.x, target.y - p.y))
      .toBeLessThanOrEqual(range + PLAYER_R + MOB_R + 1)
  })

  it('没有锁定目标时永远不出手', () => {
    const p = mkPlayer('jianshi', { targetId: null })
    expect(run(p, mkCtx('jianshi', { targetPos: { x: CENTER_X + 10, y: CENTER_Y } }), null, 20))
      .toEqual([])
  })

  it('targetPos 为 null（目标死了或不在视野）时不出手也不追', () => {
    const p = mkPlayer('jianshi', { targetId: 'm1' })
    expect(run(p, mkCtx('jianshi', { targetPos: null }), null, 10)).toEqual([])
    expect(p.path).toEqual([])
  })
})

describe('技能', () => {
  it('未学会时 cast 无效', () => {
    const p = mkPlayer('jianshi', { hasSkill: false })
    expect(run(p, mkCtx(), { type: 'cast' })).toEqual([])
    expect(p.skillCd).toBe(0)
  })

  it('无蓄气的技能立刻产生 skill 动作并进 CD', () => {
    const p = mkPlayer('jianshi', { hasSkill: true })
    expect(run(p, mkCtx(), { type: 'cast' }))
      .toEqual([{ type: 'skill', tx: undefined, ty: undefined }])
    expect(p.skillCd).toBeCloseTo(CLASSES.jianshi.skillCd, 6)
  })

  it('CD 未走完再 cast 无效', () => {
    const p = mkPlayer('jianshi', { hasSkill: true })
    run(p, mkCtx(), { type: 'cast' })
    expect(run(p, mkCtx(), { type: 'cast' })).toEqual([])
  })

  it('有蓄气的技能：蓄气中不动不出招，走完产生 castDone 并带上落点', () => {
    const p = mkPlayer('yinyangshi', { hasSkill: true })
    const ctx = mkCtx('yinyangshi')
    const landing = { x: CENTER_X + 150, y: CENTER_Y + 40 }
    expect(run(p, ctx, { type: 'cast', ...landing })).toEqual([])
    expect(p.castRemain).toBeGreaterThan(0)
    expect(p.anim).toBe('cast')
    expect(p.castTarget).toEqual(landing)

    const x0 = p.x
    const steps = Math.ceil(ctx.castTime / SIM_DT) + 1
    const acts = run(p, ctx, null, steps)
    expect(p.x).toBe(x0)
    expect(acts).toEqual([{ type: 'castDone', tx: landing.x, ty: landing.y }])
    expect(p.castTarget).toBeNull()
  })

  it('带落点的 cast 会把朝向转向落点', () => {
    const p = mkPlayer('yinyangshi', { hasSkill: true })
    run(p, mkCtx('yinyangshi'), { type: 'cast', x: CENTER_X - 100, y: CENTER_Y })
    expect(Math.abs(p.facing)).toBeCloseTo(Math.PI, 3)
  })
})

describe('clonePlayer', () => {
  it('深拷贝背包、路径与两个落点 —— 和解的重放依赖这一点', () => {
    const p = mkPlayer('jianshi', {
      inventory: [{ itemId: 'wuzhu', count: 5 }],
      path: [{ x: 10, y: 20 }, { x: 30, y: 40 }],
      moveTarget: { x: 30, y: 40 },
      castTarget: { x: 7, y: 8 },
    })
    const c = clonePlayer(p)
    c.inventory[0].count = 99
    c.path[0].x = -1
    c.path.pop()
    c.moveTarget!.x = -1
    c.castTarget!.y = -1

    expect(p.inventory[0].count).toBe(5)
    expect(p.path).toEqual([{ x: 10, y: 20 }, { x: 30, y: 40 }])
    expect(p.moveTarget).toEqual({ x: 30, y: 40 })
    expect(p.castTarget).toEqual({ x: 7, y: 8 })
  })

  it('moveTarget / castTarget 为 null 时照样能拷', () => {
    const c = clonePlayer(mkPlayer())
    expect(c.moveTarget).toBeNull()
    expect(c.castTarget).toBeNull()
  })
})
