import { describe, it, expect, vi, afterEach } from 'vitest'
import { BAJUN_EAST } from '../shared/map'
import { stepPlayer, type StepCtx } from '../shared/sim'
import { CLASSES, attackCdFor, attackRangeOf, maxHpFor } from '../shared/classes'
import { CELL, CENTER_X, CENTER_Y, SIM_DT } from '../shared/constants'
import type { PlayerState } from '../shared/types'
import { emptyEquipped } from '../shared/equip'
import { emptyStats } from '../shared/stats'

/**
 * 性能：stepPlayer 追击时，寻路目标是否过期要算一次 Math.hypot。
 * 寻路目标在某一轴上已偏离目标超过一格时必然过期，这一次开方可以省掉。
 * 计数断言：本子步 Math.hypot 只剩速度判定那一次（旧代码为 2 次）。
 */
afterEach(() => vi.restoreAllMocks())

function mkPlayer(over: Partial<PlayerState> = {}): PlayerState {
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
    moveTarget: null, path: [], targetId: 'm1', castTarget: null, castSlot: -1,
    attackCd: 0, skillCds: [0, 0, 0, 0, 0, 0, 0], statuses: [], castRemain: 0,
    respawn: 0, dead: false, anim: 'idle',
    ...over,
  }
}

function mkCtx(over: Partial<StepCtx> = {}): StepCtx {
  const c = CLASSES.jianshi
  return {
    dt: SIM_DT, map: BAJUN_EAST, speed: c.speed,
    attackCd: attackCdFor('jianshi', 1),
    attackRange: attackRangeOf('jianshi'), rangeSlack: 0, targetPos: null,
    ...over,
  }
}

describe('stepPlayer 追击的过期判定不为轴向已超一格的寻路目标开方', () => {
  it('寻路目标在某一轴偏离超过一格时，本子步只剩速度判定一次开方', () => {
    const target = { x: CENTER_X + 900, y: CENTER_Y }
    // 寻路目标沿 x 轴落后目标 3 格：必然过期，要重算路径
    const p = mkPlayer({ moveTarget: { x: target.x - 3 * CELL, y: target.y }, path: [] })
    const orig = Math.hypot
    let calls = 0
    vi.spyOn(Math, 'hypot').mockImplementation((...args: number[]) => {
      calls++
      return orig(...args)
    })
    // speed=0 让 advance 不走位，计数只剩过期判定与速度判定两类
    stepPlayer(p, null, mkCtx({ targetPos: target, speed: 0 }))
    expect(calls).toBe(1)
    expect(p.moveTarget).toEqual({ x: target.x, y: target.y })
  })
})
