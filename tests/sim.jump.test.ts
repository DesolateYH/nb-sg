import { describe, it, expect } from 'vitest'
import { BAJUN_EAST, type Platform } from '../shared/map'
import { CLASSES, CLASS_IDS } from '../shared/classes'
import {
  GRAVITY, JUMP_VELOCITY, MAX_FALL_SPEED, MOB_H, PLAYER_H, PLAYER_W, SIM_DT,
} from '../shared/constants'
import { stepPlayer, stepMob } from '../shared/sim'
import { MOB_SPAWNS } from '../shared/mobs'
import { newMob } from '../server/spawner'
import type { ClassId, Input, MobState, PlayerState } from '../shared/types'

// ---------------------------------------------------------------------------
// 解析模型
// ---------------------------------------------------------------------------

/** 起跳初速的大小（向上），构造成正数方便写公式 */
const V0 = -JUMP_VELOCITY
/** 连续解的最大跳跃高度 v²/(2g) */
const JUMP_HEIGHT = (V0 * V0) / (2 * GRAVITY)
/** 连续解的滞空时间 2v/g */
const AIRTIME = (2 * V0) / GRAVITY
/** 水平可达性一律按最慢的职业算（豪杰 180），否则豪杰会跳不过去 */
const SLOWEST_SPEED = Math.min(...CLASS_IDS.map((id) => CLASSES[id].speed))

/**
 * 垂直余量。跳跃高度只比落差高十几 px 时，手感是「刚好蹭上去」，
 * 玩家会觉得跳不上；30px 是能稳定站上去的下限。
 */
const VERT_MARGIN = 30
/**
 * 水平余量。玩家不可能帧完美地贴着台子边缘起跳，缺口必须比理论极限窄一截。
 */
const HORIZ_MARGIN = 40

/** 起跳 t 秒后相对起跳点的高度（连续解，向上为正） */
function riseAt(t: number): number {
  return V0 * t - 0.5 * GRAVITY * t * t
}

/**
 * 下落途中最后一个仍然高于 climb 的时刻。
 * 超过这个时刻脚底就低于台面了，再横移多远也踩不上去。
 * 跳不到 climb 那么高就返回 null。
 */
function lastTimeAbove(climb: number): number | null {
  const disc = V0 * V0 - 2 * GRAVITY * climb
  if (disc <= 0) return null
  return (V0 + Math.sqrt(disc)) / GRAVITY
}

/** 一次跳跃里「脚底始终不低于 climb」的最大水平位移，按最慢职业算 */
function horizReach(climb: number): number {
  const t = lastTimeAbove(climb)
  return t === null ? 0 : SLOWEST_SPEED * t
}

/**
 * 按 SIM_DT 半隐式欧拉离散积分算出的实际峰值。
 * 离散积分永远比连续解低一点，可达性必须按这个数兜底。
 */
function discreteJumpPeak(): number {
  let vy = JUMP_VELOCITY
  let rise = 0
  let peak = 0
  for (let i = 0; i < 200; i++) {
    vy += GRAVITY * SIM_DT
    rise -= vy * SIM_DT
    if (rise > peak) peak = rise
    if (vy > 0 && rise < peak) break
  }
  return peak
}

// ---------------------------------------------------------------------------
// 把地图翻译成「可站立面」
// ---------------------------------------------------------------------------

interface Surface {
  index: number
  label: string
  left: number
  right: number
  /** 台面 y，越小越高 */
  top: number
  oneWay: boolean
}

const GROUND = BAJUN_EAST.platforms[0]
const GROUND_TOP = GROUND.y

const SURFACES: Surface[] = BAJUN_EAST.platforms.map((pl, index) => ({
  index,
  label: index === 0
    ? '主地面'
    : `平台#${index} x=${pl.x} 高出地面 ${GROUND_TOP - pl.y}px`,
  left: pl.x,
  right: pl.x + pl.w,
  top: pl.y,
  oneWay: pl.oneWay === true,
}))

const AERIAL = SURFACES.slice(1)

/** 两个面在水平方向的净空隙；有重叠就是 0 */
function gapBetween(a: Surface, b: Surface): number {
  if (b.left > a.right) return b.left - a.right
  if (a.left > b.right) return a.left - b.right
  return 0
}

interface Link {
  climb: number
  gap: number
  reach: number
  vertOk: boolean
  horizOk: boolean
  ok: boolean
}

/** 从 from 面起跳能不能落到 from 之上的 to 面 */
function linkOf(from: Surface, to: Surface): Link {
  const climb = from.top - to.top
  const gap = gapBetween(from, to)
  const reach = horizReach(climb)
  const vertOk = climb > 0 && climb + VERT_MARGIN <= JUMP_HEIGHT
  const horizOk = vertOk && gap + HORIZ_MARGIN <= reach
  return { climb, gap, reach, vertOk, horizOk, ok: vertOk && horizOk }
}

/** 从主地面出发做 BFS，返回每个面需要几跳、上一跳是从哪来的 */
function solveReachability() {
  const jumps = SURFACES.map(() => Number.POSITIVE_INFINITY)
  const via: (Surface | null)[] = SURFACES.map(() => null)
  jumps[0] = 0
  const queue: number[] = [0]
  while (queue.length > 0) {
    const i = queue.shift()!
    for (const to of SURFACES) {
      if (Number.isFinite(jumps[to.index])) continue
      if (!linkOf(SURFACES[i], to).ok) continue
      jumps[to.index] = jumps[i] + 1
      via[to.index] = SURFACES[i]
      queue.push(to.index)
    }
  }
  return { jumps, via }
}

const { jumps, via } = solveReachability()

// ---------------------------------------------------------------------------
// 解析式可达性
// ---------------------------------------------------------------------------

describe('跳跃参数', () => {
  it('滞空时间在横版动作游戏的舒适区间 0.6~0.9s 内', () => {
    expect(AIRTIME).toBeGreaterThanOrEqual(0.6)
    expect(AIRTIME).toBeLessThanOrEqual(0.9)
  })

  it('离散积分的实际峰值比连续解低，但差距在 10px 以内', () => {
    const peak = discreteJumpPeak()
    expect(peak).toBeLessThan(JUMP_HEIGHT)
    expect(JUMP_HEIGHT - peak).toBeLessThan(10)
  })

  it('离散峰值足以吃下地图上最高的一级台阶再加 30px 余量', () => {
    // 「一级台阶」＝ BFS 里每个面实际要爬的那一跳，不是它离地面的总高度
    const steps = AERIAL.map((s) => linkOf(via[s.index]!, s).climb)
    const worst = Math.max(...steps)
    expect(discreteJumpPeak()).toBeGreaterThanOrEqual(worst + VERT_MARGIN)
  })

  it('最大下落速度不足以在一个子步内穿过主地面的厚度', () => {
    // 单向平台只有 20px 厚，靠 moveAndCollide 里的扫掠判定兜底；主地面靠厚度兜底
    expect(MAX_FALL_SPEED * SIM_DT).toBeLessThan(GROUND.h)
  })

  it('本图最高的落差自由落体也到不了 MAX_FALL_SPEED，钳位不影响手感', () => {
    const drop = Math.max(...AERIAL.map((s) => GROUND_TOP - s.top))
    expect(Math.sqrt(2 * GRAVITY * drop)).toBeLessThan(MAX_FALL_SPEED)
  })
})

describe('地图可达性（解析）', () => {
  it('空中的每一个平台都是单向平台', () => {
    // 下面所有「从地面直上」的判定都建立在这个前提上：
    // 单向平台可以从正下方穿过去，所以水平净空隙记 0 是诚实的。
    // 一旦有人把某块改回实心，这里必须重新推导水平窗口。
    for (const s of AERIAL) expect(s.oneWay, s.label).toBe(true)
  })

  it('主地面是实心的', () => {
    expect(GROUND.oneWay).toBeUndefined()
  })

  it.each(AERIAL.map((s) => [s.label, s] as const))('%s 可达', (_label, s) => {
    expect(Number.isFinite(jumps[s.index]), `${s.label} 够不到`).toBe(true)
    const from = via[s.index]!
    const link = linkOf(from, s)

    // 垂直：跳跃高度必须盖过落差再加余量
    expect(
      link.climb + VERT_MARGIN,
      `${s.label} 从 ${from.label} 起跳需爬 ${link.climb}px，跳跃高度只有 ${JUMP_HEIGHT.toFixed(1)}px`,
    ).toBeLessThanOrEqual(JUMP_HEIGHT)

    // 水平：最慢职业在「脚底还高于台面」的那段时间里必须走得完这段缺口
    expect(
      link.gap + HORIZ_MARGIN,
      `${s.label} 从 ${from.label} 起跳要跨 ${link.gap}px，`
      + `最慢职业 ${SLOWEST_SPEED}px/s 在窗口内只能横移 ${link.reach.toFixed(1)}px`,
    ).toBeLessThanOrEqual(link.reach)
  })

  it('最多两跳就能爬到任何一个平台', () => {
    for (const s of AERIAL) expect(jumps[s.index], s.label).toBeLessThanOrEqual(2)
  })

  it('高台确实要两跳，且中转的那级低台真的够得着', () => {
    // 高台 = 离地面超过跳跃高度的台子，按设计必须踩中间那级
    const high = AERIAL.filter((s) => GROUND_TOP - s.top > JUMP_HEIGHT)
    expect(high.length).toBeGreaterThan(0)
    for (const s of high) {
      expect(jumps[s.index], s.label).toBe(2)
      const mid = via[s.index]!
      expect(mid.index, `${s.label} 应该从空中的低台中转`).not.toBe(0)
      // 中转台自己得先能从地面上去
      expect(jumps[mid.index]).toBe(1)
      // 中转台到高台的缝不能是「看得见够不着」的死缝
      const link = linkOf(mid, s)
      expect(link.gap, `${mid.label} → ${s.label} 的缝`).toBeLessThan(link.reach - HORIZ_MARGIN)
    }
  })

  it('起跳后确实存在一段「脚底高于台面」的窗口，不是零宽度', () => {
    for (const s of AERIAL) {
      const link = linkOf(via[s.index]!, s)
      const t2 = lastTimeAbove(link.climb)!
      // t1 是上升途中第一次高过台面的时刻
      const t1 = (V0 - Math.sqrt(V0 * V0 - 2 * GRAVITY * link.climb)) / GRAVITY
      expect(t2 - t1, s.label).toBeGreaterThan(0.3)
      expect(riseAt((t1 + t2) / 2), s.label).toBeGreaterThan(link.climb)
    }
  })
})

// ---------------------------------------------------------------------------
// 积分式仿真：真的按 SIM_DT 跑 stepPlayer
// ---------------------------------------------------------------------------

const NO_INPUT: Input = {
  seq: 0, left: false, right: false, jump: false, attack: false, skill: false,
}

function mkPlayer(cls: ClassId, x: number, y: number): PlayerState {
  const c = CLASSES[cls]
  return {
    id: 'p1', nickname: '甲', cls,
    x, y, vx: 0, vy: 0, facing: 1, onGround: true,
    hp: c.maxHp, maxHp: c.maxHp, atk: c.atk, level: 1, exp: 0, wuzhu: 0,
    hasSkill: false, inventory: [],
    attackCd: 0, skillCd: 0, stun: 0, slow: 0, castRemain: 0,
    respawn: 0, dead: false, anim: 'idle',
  }
}

/** 站在主地面上的玩家 y */
const PLAYER_GROUND_Y = GROUND_TOP - PLAYER_H

function drive(
  p: PlayerState,
  cls: ClassId,
  policy: (p: PlayerState) => Partial<Input>,
  steps: number,
): void {
  const c = CLASSES[cls]
  for (let i = 0; i < steps; i++) {
    stepPlayer(
      p, { ...NO_INPUT, ...policy(p) }, SIM_DT, BAJUN_EAST,
      c.speed, c.attackCd, c.skillCd, 0,
    )
  }
}

function standingOn(p: PlayerState, pl: Platform): boolean {
  return p.onGround
    && Math.abs(p.y - (pl.y - PLAYER_H)) < 0.5
    && p.x + PLAYER_W > pl.x
    && p.x < pl.x + pl.w
}

function expectLandedOn(p: PlayerState, pl: Platform, what: string): void {
  expect(p.onGround, `${what}: 没落在实地上（y=${p.y.toFixed(1)}）`).toBe(true)
  expect(p.vy, what).toBe(0)
  expect(p.y, `${what}: y 对不上台面`).toBeCloseTo(pl.y - PLAYER_H, 4)
  // 整个碰撞盒都在台子上，不是挂在边上
  expect(p.x, `${what}: 左边缘越过台子左端`).toBeGreaterThanOrEqual(pl.x)
  expect(p.x + PLAYER_W, `${what}: 右边缘越过台子右端`).toBeLessThanOrEqual(pl.x + pl.w)
}

const PLATFORMS = BAJUN_EAST.platforms
/** 离地面最矮的那块空中平台 */
const LOWEST = AERIAL.reduce((a, b) => (a.top > b.top ? a : b))
/** 需要爬升最多的那块「一跳直上」平台 */
const TALLEST_SINGLE = AERIAL
  .filter((s) => jumps[s.index] === 1)
  .reduce((a, b) => (a.top < b.top ? a : b))

describe('积分仿真：跑跳上台', () => {
  // 最慢的职业，跳得过就都跳得过
  const CLS: ClassId = CLASS_IDS.reduce(
    (a, b) => (CLASSES[a].speed <= CLASSES[b].speed ? a : b),
  )
  // 最快的职业，用来验证反过来的失败模式：冲过头落到台子外面去
  const FASTEST: ClassId = CLASS_IDS.reduce(
    (a, b) => (CLASSES[a].speed >= CLASSES[b].speed ? a : b),
  )

  /** 助跑 + 在台子左侧 60px 处起跳 + 落地后收手 */
  function runAndJump(target: Platform, cls: ClassId = CLS): PlayerState {
    const p = mkPlayer(cls, target.x - 300, PLAYER_GROUND_Y)
    drive(p, cls, (cur) => {
      if (standingOn(cur, target)) return {}
      return { right: true, jump: cur.onGround && cur.x + PLAYER_W >= target.x - 60 }
    }, 400)
    return p
  }

  it('下面所有仿真都用最慢的职业跑', () => {
    // 用最快的职业跑出来的绿色是假绿色：豪杰跳不过去照样是 bug
    expect(CLASSES[CLS].speed).toBe(SLOWEST_SPEED)
  })

  it('最矮的台子：从主地面助跑一跳就站上去', () => {
    const target = PLATFORMS[LOWEST.index]
    const p = runAndJump(target)
    expectLandedOn(p, target, LOWEST.label)
  })

  it('一跳直上里最高的那块：同样一跳站上去', () => {
    const target = PLATFORMS[TALLEST_SINGLE.index]
    const p = runAndJump(target)
    expectLandedOn(p, target, TALLEST_SINGLE.label)
  })

  it('每一块「一跳直上」的台子都真的能助跑跳上去', () => {
    for (const s of AERIAL) {
      if (jumps[s.index] !== 1) continue
      const target = PLATFORMS[s.index]
      expectLandedOn(runAndJump(target), target, s.label)
    }
  })

  it('最快的职业同样跳得上，而且不会冲过台子右缘', () => {
    for (const s of AERIAL) {
      if (jumps[s.index] !== 1) continue
      const target = PLATFORMS[s.index]
      expectLandedOn(runAndJump(target, FASTEST), target, `${s.label}（${FASTEST}）`)
    }
  })

  it('站在台子正下方原地起跳能穿过单向平台站上去，不会被顶回地面', () => {
    const target = PLATFORMS[LOWEST.index]
    const p = mkPlayer(CLS, target.x + 100, PLAYER_GROUND_Y)
    let jumped = false
    drive(p, CLS, (cur) => {
      if (jumped) return {}
      jumped = true
      return { jump: cur.onGround }
    }, 120)
    expectLandedOn(p, target, '原地穿台')
    // 没被顶回主地面
    expect(p.y).toBeLessThan(PLAYER_GROUND_Y - 50)
  })

  it('高台：地面 → 低台 → 高台，两跳真的爬得上去', () => {
    for (const s of AERIAL) {
      if (jumps[s.index] !== 2) continue
      const high = PLATFORMS[s.index]
      const midSurface = via[s.index]!
      const mid = PLATFORMS[midSurface.index]

      const p = mkPlayer(CLS, mid.x - 300, PLAYER_GROUND_Y)
      drive(p, CLS, (cur) => {
        if (standingOn(cur, high)) return {}
        if (standingOn(cur, mid)) {
          // 在低台上继续向右，快到右缘时起跳
          return { right: true, jump: cur.x + PLAYER_W >= mid.x + mid.w - 12 }
        }
        return { right: true, jump: cur.onGround && cur.x + PLAYER_W >= mid.x - 60 }
      }, 600)

      expectLandedOn(p, high, s.label)
    }
  })

  it('以最大下落速度砸下来也不会穿过 20px 厚的单向平台', () => {
    // 每子步位移 MAX_FALL_SPEED*SIM_DT ≈ 23px > 平台厚度 20px，
    // 只有 moveAndCollide 里的扫掠判定能接住，纯 AABB 重叠判定会直接穿过去
    const target = PLATFORMS[LOWEST.index]
    const p = mkPlayer(CLS, target.x + 100, 0)
    p.onGround = false
    p.vy = MAX_FALL_SPEED
    expect(MAX_FALL_SPEED * SIM_DT).toBeGreaterThan(target.h)
    drive(p, CLS, () => ({}), 120)
    expectLandedOn(p, target, '高速下落')
  })

  it('跳不上去时会干净地落回地面，不会卡在平台里', () => {
    // 故意在离台子太远的地方起跳：应该落回主地面，而不是嵌进台子
    const target = PLATFORMS[LOWEST.index]
    const p = mkPlayer(CLS, target.x - 400, PLAYER_GROUND_Y)
    let jumped = false
    drive(p, CLS, (cur) => {
      if (!jumped && cur.onGround) { jumped = true; return { jump: true } }
      return {}
    }, 180)
    expect(p.onGround).toBe(true)
    expect(p.y).toBeCloseTo(PLAYER_GROUND_Y, 4)
  })
})

describe('单向平台对怪物无副作用', () => {
  function mk(id: string): MobState {
    return newMob(MOB_SPAWNS.find((s) => s.id === id)!)
  }

  it('所有刷新点的怪巡逻 30 秒都稳稳踩在主地面上', () => {
    const mobY = GROUND_TOP - MOB_H
    for (const sp of MOB_SPAWNS) {
      const m = mk(sp.id)
      for (let i = 0; i < 1800; i++) {
        stepMob(m, SIM_DT, BAJUN_EAST, null)
        expect(m.y, `${sp.id} 离开了主地面`).toBeCloseTo(mobY, 4)
        expect(m.x, `${sp.id} 越过巡逻左界`).toBeGreaterThanOrEqual(m.patrolMin - 2)
        expect(m.x, `${sp.id} 越过巡逻右界`).toBeLessThanOrEqual(m.patrolMax + 2)
      }
      expect(m.onGround, sp.id).toBe(true)
    }
  })

  it('怪物追击时穿过平台正下方也不会被顶起来或卡住', () => {
    // m1 的巡逻区间 380~620 正好在竹林坡低台 P1（420~720）底下
    const m = mk('m1')
    const mobY = GROUND_TOP - MOB_H
    for (let i = 0; i < 600; i++) {
      stepMob(m, SIM_DT, BAJUN_EAST, { x: m.x + 150, y: m.y })
      expect(m.y).toBeCloseTo(mobY, 4)
    }
    expect(m.onGround).toBe(true)
  })
})
