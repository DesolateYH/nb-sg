import { describe, expect, it } from 'vitest'
import { CLASSES, attackCdFor, attackRangeOf, maxHpFor } from '../shared/classes'
import { PLAYER_RESPAWN_S, SIM_DT } from '../shared/constants'
import { emptyEquipped } from '../shared/equip'
import { BAJUN_EAST } from '../shared/map'
import { MOB_SPAWNS } from '../shared/mobs'
import { stepMob, stepPlayer, type StepCtx } from '../shared/sim'
import { emptyStats } from '../shared/stats'
import { STATUSES, applyStatus } from '../shared/status'
import type { PlayerState, SimAction } from '../shared/types'
import { applyMobStatusTick, applyPlayerStatusTick } from '../server/combatResolve'
import { Room } from '../server/room'
import { newMob } from '../server/spawner'

function makePlayer(overrides: Partial<PlayerState> = {}): PlayerState {
  const cls = overrides.cls ?? 'yinyangshi'
  return {
    id: 'iteration-player', nickname: '甲', cls,
    x: BAJUN_EAST.spawnX, y: BAJUN_EAST.spawnY, vx: 0, vy: 0, facing: 0,
    hp: maxHpFor(cls, 1), maxHp: maxHpFor(cls, 1),
    level: 1, exp: 0, wuzhu: 0, visited: ['cun'],
    inventory: [], equipped: emptyEquipped(), bounty: null, stats: emptyStats(),
    combat: 0, regenAcc: 0, moveTarget: null, path: [], targetId: null,
    castTarget: null, castSlot: -1, attackCd: 0,
    skillCds: CLASSES[cls].moves.map(() => 0), statuses: [], castRemain: 0,
    respawn: 0, dead: false, anim: 'idle',
    ...overrides,
  }
}

function makeCtx(overrides: Partial<StepCtx> = {}): StepCtx {
  return {
    dt: SIM_DT, map: BAJUN_EAST, speed: CLASSES.yinyangshi.speed,
    attackCd: attackCdFor('yinyangshi', 1), attackRange: attackRangeOf('yinyangshi'),
    rangeSlack: 0, targetPos: null,
    ...overrides,
  }
}

describe('共享模拟迭代：死亡取消玩家蓄气', () => {
  it('死亡子步清空已经起手的蓄气状态', () => {
    const p = makePlayer()
    const ctx = makeCtx()
    stepPlayer(p, { type: 'cast', slot: 1, x: p.x + 150, y: p.y }, ctx)
    expect(p.castRemain).toBeGreaterThan(0)
    expect(p.castSlot).toBe(1)

    // hurtPlayer 的死亡分支设置这三项，蓄气清理由共享模拟负责。
    p.hp = 0
    p.dead = true
    p.respawn = PLAYER_RESPAWN_S
    expect(stepPlayer(p, null, ctx)).toEqual([])

    expect(p.castRemain).toBe(0)
    expect(p.castSlot).toBe(-1)
    expect(p.castTarget).toBeNull()
    expect(p.anim).toBe('dead')
  })

  it('复活后不会继续死亡前的技能，下一子步能立即移动', () => {
    const p = makePlayer()
    const ctx = makeCtx()
    stepPlayer(p, { type: 'cast', slot: 1, x: p.x + 150, y: p.y }, ctx)
    p.hp = 0
    p.dead = true
    p.respawn = PLAYER_RESPAWN_S

    const actions: SimAction[] = []
    for (let i = 0; p.dead && i < 600; i++) actions.push(...stepPlayer(p, null, ctx))
    expect(p.dead).toBe(false)
    expect(p.hp).toBe(p.maxHp)

    const spawnX = p.x
    actions.push(...stepPlayer(p, { type: 'moveTo', x: spawnX + 300, y: p.y }, ctx))
    expect(p.x).toBeGreaterThan(spawnX)
    for (let i = 0; i < 120; i++) actions.push(...stepPlayer(p, null, ctx))
    expect(actions.filter((a) => a.type === 'castDone')).toEqual([])
  })
})

describe('共享模拟迭代：蓄气起手子步保持动作锁定', () => {
  it('移动中起手立即停步并保留路径，蓄气结束后继续移动', () => {
    const p = makePlayer()
    const ctx = makeCtx()
    stepPlayer(p, { type: 'moveTo', x: p.x + 300, y: p.y }, ctx)
    expect(p.vx).toBeGreaterThan(0)
    const before = { x: p.x, y: p.y, path: p.path.map((wp) => ({ ...wp })) }
    const landing = { x: p.x, y: p.y - 150 }

    expect(stepPlayer(p, { type: 'cast', slot: 1, ...landing }, ctx)).toEqual([])
    expect({ x: p.x, y: p.y }).toEqual({ x: before.x, y: before.y })
    expect({ vx: p.vx, vy: p.vy }).toEqual({ vx: 0, vy: 0 })
    expect(p.path).toEqual(before.path)
    expect(p.facing).toBeCloseTo(-Math.PI / 2, 6)
    expect(p.castRemain).toBe(CLASSES.yinyangshi.moves[1].castTime)
    expect(p.skillCds[1]).toBe(CLASSES.yinyangshi.moves[1].cd)
    expect(p.anim).toBe('cast')

    const actions: SimAction[] = []
    for (let i = 0; p.castRemain > 0 && i < 120; i++) {
      actions.push(...stepPlayer(p, null, ctx))
      expect({ x: p.x, y: p.y }).toEqual({ x: before.x, y: before.y })
    }
    expect(actions).toEqual([{ type: 'castDone', slot: 1, tx: landing.x, ty: landing.y }])
    stepPlayer(p, null, ctx)
    expect(p.x).toBeGreaterThan(before.x)
  })

  it('有射程内锁定目标时起手不夹带普攻，完成蓄气后恢复普攻', () => {
    const p = makePlayer({ targetId: 'iteration-mob' })
    const ctx = makeCtx({ targetPos: { x: p.x + 30, y: p.y } })
    const landing = { x: p.x, y: p.y - 150 }

    expect(stepPlayer(p, { type: 'cast', slot: 1, ...landing }, ctx)).toEqual([])
    expect(p.attackCd).toBe(0)
    expect(p.targetId).toBe('iteration-mob')
    expect(p.anim).toBe('cast')
    expect(p.facing).toBeCloseTo(-Math.PI / 2, 6)

    const actions: SimAction[] = []
    for (let i = 0; p.castRemain > 0 && i < 120; i++) actions.push(...stepPlayer(p, null, ctx))
    expect(actions).toEqual([{ type: 'castDone', slot: 1, tx: landing.x, ty: landing.y }])
    expect(stepPlayer(p, null, ctx)).toEqual([{ type: 'attack' }])
  })

  it('无蓄气技能仍在移动中立即生效并继续原路径', () => {
    const p = makePlayer({ cls: 'xianshushi' })
    const ctx = makeCtx({
      speed: CLASSES.xianshushi.speed,
      attackCd: attackCdFor('xianshushi', 1), attackRange: attackRangeOf('xianshushi'),
    })
    stepPlayer(p, { type: 'moveTo', x: p.x + 300, y: p.y }, ctx)
    const beforeX = p.x

    expect(stepPlayer(p, { type: 'cast', slot: 0 }, ctx))
      .toEqual([{ type: 'skill', slot: 0, tx: undefined, ty: undefined }])
    expect(p.castRemain).toBe(0)
    expect(p.x).toBeGreaterThan(beforeX)
    expect(p.path.length).toBeGreaterThan(0)
  })
})

describe('共享模拟迭代：状态跳不能穿过死亡复活边界', () => {
  it('玩家复活子步不再结算死亡期间到点的中毒跳，仍然满血复活', () => {
    const room = new Room()
    const p = makePlayer({ dead: true, hp: 0, respawn: SIM_DT, attackCd: SIM_DT * 2 })
    applyStatus(p.statuses, 'zhongdu', 6, 3)
    p.statuses[0].acc = STATUSES.zhongdu.interval! - SIM_DT / 2
    p.skillCds[0] = SIM_DT * 2

    const actions = stepPlayer(p, null, makeCtx())
    for (const action of actions) {
      if (action.type === 'statusTick') applyPlayerStatusTick(room, p, action)
    }

    expect(p.dead).toBe(false)
    expect(p.hp).toBe(p.maxHp)
    expect(p.statuses).toEqual([])
    expect(actions).toEqual([])
    expect(p.attackCd).toBe(SIM_DT)
    expect(p.skillCds[0]).toBe(SIM_DT)
  })

  it('怪物重生子步不再结算上一条命到点的追魂跳，仍然满血重生', () => {
    const room = new Room()
    const m = newMob(MOB_SPAWNS[0])
    m.dead = true
    m.hp = 0
    m.respawn = SIM_DT
    m.attackCd = SIM_DT * 2
    applyStatus(m.statuses, 'zhuihun', 9, 5)
    m.statuses[0].acc = STATUSES.zhuihun.interval! - SIM_DT / 2

    const actions = stepMob(m, SIM_DT, room.map, null)
    for (const action of actions) {
      if (action.type === 'statusTick') applyMobStatusTick(room, m, action)
    }

    expect(m.dead).toBe(false)
    expect(m.hp).toBe(m.maxHp)
    expect(m.statuses).toEqual([])
    expect(actions).toEqual([])
    expect(m.attackCd).toBe(SIM_DT)
  })

  it('活着的玩家仍按正常状态跳扣血', () => {
    const room = new Room()
    const p = makePlayer()
    applyStatus(p.statuses, 'zhongdu', 6, 3)
    p.statuses[0].acc = STATUSES.zhongdu.interval! - SIM_DT / 2
    const hpBefore = p.hp

    const actions = stepPlayer(p, null, makeCtx())
    for (const action of actions) {
      if (action.type === 'statusTick') applyPlayerStatusTick(room, p, action)
    }

    expect(actions).toEqual([{ type: 'statusTick', id: 'zhongdu', effect: 'dot', amount: 3 }])
    expect(p.hp).toBe(hpBefore - 3)
  })

  it('活着的怪物仍按正常状态跳扣血', () => {
    const room = new Room()
    const m = newMob(MOB_SPAWNS[0])
    applyStatus(m.statuses, 'zhuihun', 9, 5)
    m.statuses[0].acc = STATUSES.zhuihun.interval! - SIM_DT / 2
    const hpBefore = m.hp

    const actions = stepMob(m, SIM_DT, room.map, null)
    for (const action of actions) {
      if (action.type === 'statusTick') applyMobStatusTick(room, m, action)
    }

    expect(actions).toEqual([{ type: 'statusTick', id: 'zhuihun', effect: 'dot', amount: 5 }])
    expect(m.hp).toBe(hpBefore - 5)
  })
})
