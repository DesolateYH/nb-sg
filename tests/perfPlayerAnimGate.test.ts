import { describe, it, expect, vi, afterEach } from 'vitest'
import { BAJUN_EAST } from '../shared/map'
import { stepPlayer, type StepCtx } from '../shared/sim'
import { CLASSES, attackCdFor, attackRangeOf, maxHpFor } from '../shared/classes'
import { CENTER_X, CENTER_Y, SIM_DT } from '../shared/constants'
import type { PlayerState } from '../shared/types'
import { emptyEquipped } from '../shared/equip'
import { emptyStats } from '../shared/stats'

/**
 * 性能：stepPlayer 收尾时要用 Math.hypot(vx, vy) > 0.001 判断是否在跑动。
 * 跑动时 vx 或 vy 必然远大于阈值，可以先看单轴，省掉这次开方。
 * 计数断言：沿一段远路径跑动的那一子步里，Math.hypot 只剩 waypoint 推进那一次。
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
    moveTarget: null, path: [], targetId: null, castTarget: null, castSlot: -1,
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

describe('stepPlayer 跑动判定不为单轴已够快的速度开方', () => {
  it('沿远路径跑动的一子步里，Math.hypot 只剩 waypoint 推进那一次', () => {
    const p = mkPlayer({ path: [{ x: CENTER_X + 1000, y: CENTER_Y }] })
    const orig = Math.hypot
    let calls = 0
    vi.spyOn(Math, 'hypot').mockImplementation((...args: number[]) => {
      calls++
      return orig(...args)
    })
    stepPlayer(p, null, mkCtx())
    const count = calls
    // 旧代码 2 次：waypoint 推进 1 次 + 跑动判定 1 次；跑动判定省掉后应为 1
    expect(p.anim).toBe('run')
    expect(count).toBe(1)
  })
})
