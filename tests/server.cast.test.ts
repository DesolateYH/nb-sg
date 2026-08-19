import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { runTick } from '../server/loop'
import { CLASSES } from '../shared/classes'
import { meleeBoxOf } from '../shared/combat'
import type { CastEvent, ServerMsg } from '../shared/protocol'
import type { ClassId, Input } from '../shared/types'

/**
 * 出招广播（cast 事件）。客户端靠它给「别人」放的技能画特效，
 * 所以这里关心三件事：该发的时候发了、坐标朝向足以还原真实判定范围、
 * 不该发的时候（没学会 / 死了 / 还在蓄气）一个都别发。
 */

function ctx(id: string, inbox: ServerMsg[]): ClientCtx {
  return {
    id, token: id, send: (m) => inbox.push(m),
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    lastInputApplied: null, missedSubsteps: 0, inputBudget: 0, chatCooldown: 0,
  }
}

function casts(inbox: ServerMsg[]): CastEvent[] {
  return inbox
    .filter((m): m is Extract<ServerMsg, { t: 'event' }> => m.t === 'event')
    .map((m) => m.ev)
    .filter((ev): ev is CastEvent => ev.type === 'cast')
}

let seq = 0
function feed(c: ClientCtx, over: Partial<Input>, n = 3): void {
  for (let i = 0; i < n; i++) {
    c.inputQueue.push({
      seq: seq++, left: false, right: false, jump: false, attack: false, skill: false, ...over,
    })
  }
}

/** 建房 + 站定：先空跑几 tick 落地，之后玩家不动，事件坐标才有确定值可断言 */
function setup(cls: ClassId) {
  const room = new Room()
  const inbox: ServerMsg[] = []
  const c = ctx('p1', inbox)
  const p = newPlayer('p1', '甲', cls, room.map)
  room.addPlayer(p, c)
  for (let i = 0; i < 20; i++) runTick(room)
  inbox.length = 0
  return { room, p, c, inbox }
}

describe('出招广播 cast 事件', () => {
  it('普攻发一条 cast，坐标与朝向就是出招瞬间的玩家状态', () => {
    const { room, p, c, inbox } = setup('jianshi')
    p.facing = 1
    const { x, y } = p

    feed(c, { attack: true })
    runTick(room)

    const evs = casts(inbox)
    expect(evs).toHaveLength(1)
    expect(evs[0]).toMatchObject({
      type: 'cast', playerId: 'p1', cls: 'jianshi', which: 'attack', facing: 1,
    })
    expect(evs[0].x).toBeCloseTo(x, 1)
    expect(evs[0].y).toBeCloseTo(y, 1)
  })

  it('事件里的坐标朝向足以还原服务端结算用的那个命中盒', () => {
    const { room, p, c, inbox } = setup('haojie')
    p.facing = -1
    const spec = CLASSES.haojie.attack
    if (spec.kind !== 'melee_box') throw new Error('应为 melee_box')
    const truth = meleeBoxOf(p.x, p.y, p.facing, spec)

    feed(c, { attack: true })
    runTick(room)

    const ev = casts(inbox)[0]
    expect(ev.facing).toBe(-1)
    const fromEvent = meleeBoxOf(ev.x, ev.y, ev.facing, spec)
    expect(fromEvent.x).toBeCloseTo(truth.x, 1)
    expect(fromEvent.y).toBeCloseTo(truth.y, 1)
    expect(fromEvent.w).toBe(truth.w)
    expect(fromEvent.h).toBe(truth.h)
  })

  it('技能发 which=skill 的 cast', () => {
    const { room, p, c, inbox } = setup('jianshi')
    p.hasSkill = true

    feed(c, { skill: true })
    runTick(room)

    const evs = casts(inbox)
    expect(evs).toHaveLength(1)
    expect(evs[0].which).toBe('skill')
  })

  it('没学会技能时不发 cast——否则客户端会给一个没结算的招画特效', () => {
    const { room, p, c, inbox } = setup('jianshi')
    p.hasSkill = false

    feed(c, { skill: true })
    runTick(room)

    expect(casts(inbox)).toHaveLength(0)
  })

  it('死亡的玩家不发 cast', () => {
    const { room, p, c, inbox } = setup('jianshi')
    p.dead = true
    p.hp = 0
    p.respawn = 99

    feed(c, { attack: true })
    runTick(room)

    expect(casts(inbox)).toHaveLength(0)
  })

  it('狂炎涌：蓄气全程不发，落地判定那一刻才发一条', () => {
    const { room, p, c, inbox } = setup('yinyangshi')
    p.hasSkill = true
    const spec = CLASSES.yinyangshi.skill
    if (spec.kind !== 'ground_aoe') throw new Error('应为 ground_aoe')

    feed(c, { skill: true })
    runTick(room)
    // 起手这一 tick 只进入蓄气，不该有任何出招表现
    expect(p.castRemain).toBeGreaterThan(0)
    expect(casts(inbox)).toHaveLength(0)

    // 蓄气走完
    for (let i = 0; i < 40 && p.castRemain > 0; i++) runTick(room)
    expect(p.castRemain).toBe(0)

    const evs = casts(inbox)
    expect(evs).toHaveLength(1)
    expect(evs[0]).toMatchObject({ cls: 'yinyangshi', which: 'skill' })
    // 带的是玩家自己的位置，落点由客户端按 spec.range 现算，与服务端算式一致
    expect(evs[0].x).toBeCloseTo(p.x, 1)
  })

  it('同房间的其他玩家也收得到——远端特效就靠这条', () => {
    const room = new Room()
    const inboxA: ServerMsg[] = []
    const inboxB: ServerMsg[] = []
    const ca = ctx('pa', inboxA)
    const cb = ctx('pb', inboxB)
    room.addPlayer(newPlayer('pa', '甲', 'jianshi', room.map), ca)
    room.addPlayer(newPlayer('pb', '乙', 'xianshushi', room.map), cb)
    for (let i = 0; i < 20; i++) runTick(room)
    inboxA.length = 0
    inboxB.length = 0

    feed(ca, { attack: true })
    runTick(room)

    expect(casts(inboxA)).toHaveLength(1)
    expect(casts(inboxB)).toHaveLength(1)
    expect(casts(inboxB)[0].playerId).toBe('pa')
  })

  it('一次 tick 里同一个人不会因为 3 个子步就发 3 条（冷却挡住）', () => {
    const { room, c, inbox } = setup('haojie')
    feed(c, { attack: true }, 3)
    runTick(room)
    expect(casts(inbox)).toHaveLength(1)
  })
})
