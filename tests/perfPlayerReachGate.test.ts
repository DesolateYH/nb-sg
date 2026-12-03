import { describe, it, expect, vi, afterEach } from 'vitest'
import { BAJUN_EAST } from '../shared/map'
import { stepPlayer, type StepCtx } from '../shared/sim'
import { CLASSES, attackCdFor, attackRangeOf, maxHpFor } from '../shared/classes'
import { CENTER_X, CENTER_Y, SIM_DT } from '../shared/constants'
import type { PlayerState } from '../shared/types'
import { emptyEquipped } from '../shared/equip'
import { emptyStats } from '../shared/stats'

/**
 * 性能：stepPlayer 每个子步都对锁定目标算一次 Math.hypot 判断是否超出追击射程。
 * 目标在某一轴上已经超出射程时，欧氏距离必然更大，这一次开方可以省掉。
 * 计数断言：目标远在追击射程外、且 moveTarget 没过期时，本子步的 Math.hypot
 * 只剩「是否过期」那一次。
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

describe('stepPlayer 追击判定不为轴向已超距的目标开方', () => {
  it('目标远在追击射程外且寻路目标未过期时，本子步不再为远近判定开方', () => {
    const target = { x: CENTER_X + 900, y: CENTER_Y }
    const p = mkPlayer({ moveTarget: { x: target.x, y: target.y }, path: [] })
    const orig = Math.hypot
    let calls = 0
    vi.spyOn(Math, 'hypot').mockImplementation((...args: number[]) => {
      calls++
      return orig(...args)
    })
    stepPlayer(p, null, mkCtx({ targetPos: target }))
    const count = calls
    // 旧代码 3 次：远近判定 + 过期判定 + advance 里的动画速度判定；远近判定省掉后应为 2
    expect(count).toBe(2)
  })
})
