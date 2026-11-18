import { describe, it, expect } from 'vitest'
import { BAJUN_EAST } from '../shared/map'
import { clonePlayer, stepPlayer, type StepCtx } from '../shared/sim'
import { CLASSES, attackCdFor, attackRangeOf, castTimeOf, maxHpFor } from '../shared/classes'
import {
  CENTER_X, CENTER_Y, MOB_R, PLAYER_R, PLAYER_RESPAWN_S, SIM_DT,
} from '../shared/constants'
import { applyStatus } from '../shared/status'
import type { ClassId, Command, PlayerState } from '../shared/types'
import { emptyEquipped } from '../shared/equip'
import { emptyStats } from '../shared/stats'

function mkPlayer(cls: ClassId = 'jianshi', over: Partial<PlayerState> = {}): PlayerState {
  const c = CLASSES[cls]
  return {
    id: 'p1', nickname: '甲', cls,
    x: CENTER_X, y: CENTER_Y, vx: 0, vy: 0, facing: 0,
    hp: maxHpFor(cls, 1), maxHp: maxHpFor(cls, 1), level: 1, exp: 0, wuzhu: 0, visited: ['cun'],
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

function mkCtx(cls: ClassId = 'jianshi', over: Partial<StepCtx> = {}): StepCtx {
  const c = CLASSES[cls]
  return {
    dt: SIM_DT, map: BAJUN_EAST, speed: c.speed,
    attackCd: attackCdFor(cls, 1),
    attackRange: attackRangeOf(cls),
    // 这些用例走的是客户端那一侧的判定，所以容差是 0（见 StepCtx.rangeSlack）
    rangeSlack: 0,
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
    p.skillCds[0] = SIM_DT * 0.5
    run(p, mkCtx(), null, 3)
    expect(p.attackCd).toBe(0)
    expect(p.skillCds[0]).toBe(0)
  })

  it('状态到期后从列表里移除', () => {
    const p = mkPlayer('jianshi')
    applyStatus(p.statuses, 'hunmi', SIM_DT * 1.5)
    applyStatus(p.statuses, 'jiansu', SIM_DT * 0.5, 0.5)
    run(p, mkCtx(), null, 3)
    expect(p.statuses).toEqual([])
  })

  it('dt=0 是空步：不移动、不产生 NaN 速度、计时不推进', () => {
    const p = mkPlayer('jianshi')
    p.attackCd = 0.5
    p.skillCds[0] = 0.5
    const x0 = p.x
    const y0 = p.y
    const acts = stepPlayer(p, { type: 'moveTo', x: x0 + 300, y: y0 }, mkCtx('jianshi', { dt: 0 }))
    expect(p.x).toBe(x0)
    expect(p.y).toBe(y0)
    expect(Number.isFinite(p.vx)).toBe(true)
    expect(p.vx).toBe(0)
    expect(p.vy).toBe(0)
    expect(p.attackCd).toBe(0.5)
    expect(p.skillCds[0]).toBe(0.5)
    expect(acts.filter((a) => a.type === 'statusTick')).toEqual([])
  })

  it('dt=NaN 一律当 0 扱：不秒清冷却、不秒复活、不毒出 NaN 速度', () => {
    const p = mkPlayer('jianshi')
    p.attackCd = 5
    p.skillCds[0] = 5
    const x0 = p.x
    stepPlayer(p, { type: 'moveTo', x: x0 + 300, y: p.y }, mkCtx('jianshi', { dt: NaN }))
    expect(p.attackCd).toBe(5)
    expect(p.skillCds[0]).toBe(5)
    expect(Number.isFinite(p.vx)).toBe(true)
    expect(p.x).toBe(x0)

    const dead = mkPlayer('jianshi', { dead: true, hp: 0, respawn: 10 })
    stepPlayer(dead, null, mkCtx('jianshi', { dt: NaN }))
    expect(dead.dead).toBe(true)
    expect(dead.respawn).toBe(10)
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

  it('深拷贝 visited 数组 —— 探索进度变更不应污染原件', () => {
    const p = mkPlayer('jianshi', { visited: ['cun', 'xigu1'] })
    const c = clonePlayer(p)
    c.visited.push('guji1')
    c.visited[0] = 'x' as never
    expect(p.visited).toEqual(['cun', 'xigu1'])
  })
})

describe('技能：按槽位', () => {
  it('等级不够的槽位放不出来', () => {
    // 剑侍的 5 级招在 slot 2
    const p = mkPlayer('jianshi', { level: 1 })
    expect(run(p, mkCtx(), { type: 'cast', slot: 2 })).toEqual([])
    expect(p.skillCds.every((c) => c === 0)).toBe(true)
  })

  it('等级够了就放得出来，并只让那一槽进 CD', () => {
    const p = mkPlayer('jianshi', { level: 5, targetId: 'm1' })
    expect(run(p, mkCtx(), { type: 'cast', slot: 2 }))
      .toEqual([{ type: 'skill', slot: 2, tx: undefined, ty: undefined }])
    expect(p.skillCds[2]).toBeCloseTo(CLASSES.jianshi.moves[2].cd, 6)
    expect(p.skillCds[0]).toBe(0)
    expect(p.skillCds[1]).toBe(0)
  })

  it('targeted 技能没锁定目标时不出招、也不进 CD —— 不然结算端静默丢弃，CD 却白烧了', () => {
    const p = mkPlayer('jianshi', { level: 25, targetId: null })
    expect(run(p, mkCtx(), { type: 'cast', slot: 0 })).toEqual([])
    expect(p.skillCds[0]).toBe(0)
  })

  it('projectile 技能没锁定目标时同样不出招、不进 CD —— spawnProjectile 也是没目标就 return', () => {
    // 阴阳士 slot 0「火炎」是 projectile。这一条是 4f4be4f 那道闸只写了
    // targeted、漏掉 16 条 projectile 的回归测试
    const p = mkPlayer('yinyangshi', { level: 1, targetId: null })
    expect(run(p, mkCtx('yinyangshi'), { type: 'cast', slot: 0 })).toEqual([])
    expect(p.skillCds[0]).toBe(0)
    expect(p.castRemain).toBe(0)
  })

  it('cast 带 targetId 就地锁定并出招 —— 自动锁定不需要先发一条 attackTarget', () => {
    const p = mkPlayer('jianshi', { level: 25, targetId: null })
    expect(run(p, mkCtx(), { type: 'cast', slot: 0, targetId: 'm7' }))
      .toEqual([{ type: 'skill', slot: 0, tx: undefined, ty: undefined }])
    expect(p.targetId).toBe('m7')
    expect(p.skillCds[0]).toBeGreaterThan(0)
  })

  it('cast 带 targetId 会顶掉旧目标 —— 客户端只在没有有效目标时才带它', () => {
    const p = mkPlayer('jianshi', { level: 25, targetId: 'old' })
    run(p, mkCtx(), { type: 'cast', slot: 0, targetId: 'new' })
    expect(p.targetId).toBe('new')
  })

  it('放弹丸技能时朝向转向锁定目标 —— 不然出膛闪光与弓弦会画在背后', () => {
    // W3-T1 发现：客户端/render 的出膛闪光沿 fx.facing 画，而 cast 分支
    // 只对带落点的招式更新 facing。技能弹丸的实际方向是朝锁定目标的，
    // 站在原地朝反方向按技能时闪光就画在背后。
    // 目标放在射程内（不触发追击），attackCd 压住自动普攻（它也会改朝向）。
    const p = mkPlayer('yinyangshi', {
      level: 1, targetId: 'm1', facing: Math.PI, attackCd: 1,
    })
    const ctx = mkCtx('yinyangshi', { targetPos: { x: CENTER_X + 50, y: CENTER_Y } })
    run(p, ctx, { type: 'cast', slot: 0 })
    expect(p.facing).toBeCloseTo(0, 3)
  })

  it('放锁定技能时朝向转向锁定目标 —— 不然刀光会画在背后', () => {
    const p = mkPlayer('jianshi', {
      level: 1, targetId: 'm1', facing: Math.PI, attackCd: 1,
    })
    const ctx = mkCtx('jianshi', { targetPos: { x: CENTER_X + 50, y: CENTER_Y } })
    run(p, ctx, { type: 'cast', slot: 0 })
    expect(p.facing).toBeCloseTo(0, 3)
  })

  it('不需要锁定的招式带了 targetId 也不会改锁定 —— 闸门只管那两类', () => {
    // 仙术士 slot 0「回春术」是 ally_heal：自己在范围内挑己方，不看 targetId
    const p = mkPlayer('xianshushi', { level: 1, targetId: null })
    expect(run(p, mkCtx('xianshushi'), { type: 'cast', slot: 0, targetId: 'm7' }).length)
      .toBeGreaterThan(0)
    expect(p.targetId).toBeNull()
  })

  it('每招各自一个 CD，互不干扰', () => {
    const p = mkPlayer('jianshi', { level: 25, targetId: 'm1' })
    run(p, mkCtx(), { type: 'cast', slot: 0 })
    run(p, mkCtx(), { type: 'cast', slot: 1 })
    expect(p.skillCds[0]).toBeGreaterThan(0)
    expect(p.skillCds[1]).toBeGreaterThan(0)
    expect(p.skillCds[2]).toBe(0)
  })

  it('CD 未走完再放同一槽无效', () => {
    const p = mkPlayer('jianshi', { level: 25, targetId: 'm1' })
    run(p, mkCtx(), { type: 'cast', slot: 0 })
    expect(run(p, mkCtx(), { type: 'cast', slot: 0 })).toEqual([])
  })

  it('越界槽位在模拟层也不生效 —— 协议层已经拒了，这是第二道', () => {
    const p = mkPlayer('jianshi', { level: 25 })
    expect(run(p, mkCtx(), { type: 'cast', slot: 99 })).toEqual([])
  })

  it('蓄气按槽位取，castDone 带回同一个槽位', () => {
    const p = mkPlayer('yinyangshi', { level: 1 })
    const ctx = mkCtx('yinyangshi')
    expect(run(p, ctx, { type: 'cast', slot: 1, x: CENTER_X + 150, y: CENTER_Y })).toEqual([])
    expect(p.castRemain).toBeGreaterThan(0)
    expect(p.castSlot).toBe(1)
    const steps = Math.ceil(CLASSES.yinyangshi.moves[1].castTime / SIM_DT) + 1
    const acts = run(p, ctx, null, steps)
    expect(acts).toEqual([
      { type: 'castDone', slot: 1, tx: CENTER_X + 150, ty: CENTER_Y },
    ])
    expect(p.castSlot).toBe(-1)
  })

  it('昏迷打断蓄气：被打断的招不产生 castDone，醒来也不会续放', () => {
    const p = mkPlayer('yinyangshi', { level: 1 })
    const ctx = mkCtx('yinyangshi')
    run(p, ctx, { type: 'cast', slot: 1, x: CENTER_X + 150, y: CENTER_Y })
    expect(p.castRemain).toBeGreaterThan(0)
    applyStatus(p.statuses, 'hunmi', 2)
    const steps = Math.ceil(CLASSES.yinyangshi.moves[1].castTime / SIM_DT) + 1
    const acts = run(p, ctx, null, steps)
    expect(acts.filter((a) => a.type === 'castDone')).toEqual([])
    expect(p.castRemain).toBe(0)
    expect(p.castSlot).toBe(-1)
  })

  it('cast 非有限落点按无落点扱：朝向不变，castTarget 为空，castDone 不带 NaN', () => {
    const p = mkPlayer('yinyangshi', { level: 1 })
    const ctx = mkCtx('yinyangshi')
    p.facing = 0
    expect(run(p, ctx, { type: 'cast', slot: 1, x: NaN, y: NaN })).toEqual([])
    expect(p.castRemain).toBeGreaterThan(0)
    expect(p.castTarget).toBeNull()
    expect(p.facing).toBe(0)
    const steps = Math.ceil(CLASSES.yinyangshi.moves[1].castTime / SIM_DT) + 1
    const acts = run(p, ctx, null, steps)
    expect(acts[0]).toMatchObject({ type: 'castDone', slot: 1 })
    const done = acts[0] as { type: 'castDone'; slot: number; tx?: number; ty?: number }
    expect(Number.isNaN(done.tx)).toBe(false)
    expect(Number.isNaN(done.ty)).toBe(false)
  })

  it('targetPos NaN 按空目标扱：不误清已有的 moveTo 路径、不出手', () => {
    const p = mkPlayer('jianshi', { targetId: 'm1' })
    const ctx = mkCtx('jianshi')
    stepPlayer(p, { type: 'moveTo', x: CENTER_X + 300, y: CENTER_Y }, ctx)
    p.targetId = 'm1' // moveTo 已清锁定，手动恢复以覆盖 chase 分支
    const before = p.path.map((w) => ({ ...w }))
    expect(before.length).toBeGreaterThan(0)
    const acts = stepPlayer(p, null, mkCtx('jianshi', { targetPos: { x: NaN, y: NaN } }))
    expect(acts).toEqual([])
    expect(p.path.length).toBeGreaterThan(0)
    expect(Number.isFinite(p.x)).toBe(true)
  })
})
