import { describe, it, expect } from 'vitest'
import { BAJUN_EAST } from '../shared/map'
import { stepPlayer, type StepCtx } from '../shared/sim'
import { CLASSES, attackCdFor, attackRangeOf, maxHpFor } from '../shared/classes'
import {
  CENTER_X, CENTER_Y, INTERP_DELAY_MS, MOB_R, PLAYER_R, RANGE_SLACK, SIM_DT,
} from '../shared/constants'
import { MOBS } from '../shared/mobs'
import type { ClassId, PlayerState, Waypoint } from '../shared/types'
import { emptyEquipped } from '../shared/equip'
import { emptyStats } from '../shared/stats'

/**
 * 「攻击怪，怪不掉血」的回归。
 *
 * 两端跑的是 shared/sim 里同一个开火闸，但喂进去的 `targetPos` 不是同一个时刻的：
 * 服务端给实时位置，客户端给插值出来的（落后 INTERP_DELAY_MS）。怪在动时
 * 两边算出不同结论 —— 客户端挥手、出声、扣本地 CD，服务端却不吐 attack 动作。
 *
 * 修法是让服务端宽一个 RANGE_SLACK，于是「客户端认为够得着」蕴含
 * 「服务端也够得着」。这一组钉的就是那个蕴含关系，以及它**没有**渗进
 * 追击的停止距离（那会引入持续的小幅纠偏）。
 */

const CLS: ClassId = 'jianshi'

function mkPlayer(over: Partial<PlayerState> = {}): PlayerState {
  const cls = CLS
  return {
    id: 'p1', nickname: '甲', cls,
    x: CENTER_X, y: CENTER_Y, vx: 0, vy: 0, facing: 0,
    hp: maxHpFor(cls, 1), maxHp: maxHpFor(cls, 1), level: 1, exp: 0, wuzhu: 0, visited: ['cun'],
    inventory: [], equipped: emptyEquipped(), bounty: null, stats: emptyStats(),
    combat: 0, regenAcc: 0,
    moveTarget: null, path: [], targetId: 'm1', castTarget: null, castSlot: -1,
    attackCd: 0, skillCds: [0, 0, 0, 0, 0, 0, 0], statuses: [], castRemain: 0,
    respawn: 0, dead: false, anim: 'idle',
    ...over,
  }
}

/** slack 是两端唯一的差别，所以只有它是参数。speed 只为下面那个 fires() 而开 */
function mkCtx(rangeSlack: number, targetPos: Waypoint | null, speed = CLASSES[CLS].speed): StepCtx {
  const cls = CLS
  return {
    dt: SIM_DT, map: BAJUN_EAST, speed,
    attackCd: attackCdFor(cls, 1),
    attackRange: attackRangeOf(cls),
    rangeSlack,
    targetPos,
  }
}

/**
 * 站在原地、目标在正东 dist 处，这一步有没有出手。
 *
 * **speed 给 0**。不给的话 stepPlayer 会先追一步（220 px/s × SIM_DT ≈ 3.7px）
 * 再判开火，于是「射程 + 1px」也能打到 —— 那测的是追击而不是开火闸。
 * 这个函数要隔离的就是开火闸本身。
 */
function fires(rangeSlack: number, dist: number): boolean {
  const p = mkPlayer()
  const ctx = mkCtx(rangeSlack, { x: CENTER_X + dist, y: CENTER_Y }, 0)
  return stepPlayer(p, null, ctx).some((a) => a.type === 'attack')
}

const REACH = attackRangeOf('jianshi') + PLAYER_R + MOB_R // 圆心距的射程上界

describe('射程容差', () => {
  it('客户端（slack 0）判在射程内，服务端（slack 24）一定也在 —— 就算怪已经跑远了', () => {
    // 客户端看到的是 INTERP_DELAY_MS 之前的位置，服务端看到的是现在的。
    // 最快的怪是红貂 110 px/s，链路差时有效延迟可能到 2 倍标称值
    const drift = MOBS.hongdiao.speed * (INTERP_DELAY_MS / 1000) * 2
    expect(drift).toBeLessThanOrEqual(RANGE_SLACK)

    // 扫一遍客户端会出手的全部距离，检查服务端在「怪又跑了 drift」之后仍然出手
    for (let seen = 0; seen <= REACH; seen += 1) {
      if (!fires(0, seen)) continue
      expect(fires(RANGE_SLACK, seen + drift)).toBe(true)
    }
  })

  it('slack 只放宽服务端；客户端的射程一个像素都没变', () => {
    // 恰好越界那一格：客户端不出手（玩家看到的射程不变）
    expect(fires(0, REACH + 1)).toBe(false)
    // 同一格服务端会出手 —— 这正是它的作用，也是它唯一的作用
    expect(fires(RANGE_SLACK, REACH + 1)).toBe(true)
    // 宽出去也是有限的，不是无限射程
    expect(fires(RANGE_SLACK, REACH + RANGE_SLACK + 1)).toBe(false)
  })

  it('**slack 不进追击的停止距离** —— 两端的落点必须逐位相同', () => {
    // 挑一个「客户端要继续走、服务端加了 slack 之后可能以为到了」的距离
    for (const dist of [REACH + 1, REACH + RANGE_SLACK / 2, REACH + RANGE_SLACK, REACH + 200]) {
      const target = { x: CENTER_X + dist, y: CENTER_Y }
      const a = mkPlayer({ attackCd: 1 }) // 压住出手，只看移动决策
      const b = mkPlayer({ attackCd: 1 })
      stepPlayer(a, null, mkCtx(0, target))
      stepPlayer(b, null, mkCtx(RANGE_SLACK, target))
      expect(b.moveTarget).toEqual(a.moveTarget)
      expect(b.path.length).toBe(a.path.length)
      expect(b.x).toBeCloseTo(a.x, 10)
      expect(b.y).toBeCloseTo(a.y, 10)
    }
  })

  it('没锁目标时 slack 什么都不做', () => {
    const p = mkPlayer({ targetId: null })
    expect(stepPlayer(p, null, mkCtx(RANGE_SLACK, null)).some((a) => a.type === 'attack')).toBe(false)
  })
})
