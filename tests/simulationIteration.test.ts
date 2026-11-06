import { describe, expect, it } from 'vitest'
import { CLASSES, attackCdFor, attackRangeOf, maxHpFor } from '../shared/classes'
import { PLAYER_RESPAWN_S, SIM_DT } from '../shared/constants'
import { emptyEquipped } from '../shared/equip'
import { BAJUN_EAST } from '../shared/map'
import { stepPlayer, type StepCtx } from '../shared/sim'
import { emptyStats } from '../shared/stats'
import type { PlayerState, SimAction } from '../shared/types'

function makePlayer(overrides: Partial<PlayerState> = {}): PlayerState {
  return {
    id: 'iteration-player', nickname: '甲', cls: 'yinyangshi',
    x: BAJUN_EAST.spawnX, y: BAJUN_EAST.spawnY, vx: 0, vy: 0, facing: 0,
    hp: maxHpFor('yinyangshi', 1), maxHp: maxHpFor('yinyangshi', 1),
    level: 1, exp: 0, wuzhu: 0, visited: ['cun'],
    inventory: [], equipped: emptyEquipped(), bounty: null, stats: emptyStats(),
    combat: 0, regenAcc: 0, moveTarget: null, path: [], targetId: null,
    castTarget: null, castSlot: -1, attackCd: 0,
    skillCds: CLASSES.yinyangshi.moves.map(() => 0), statuses: [], castRemain: 0,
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
