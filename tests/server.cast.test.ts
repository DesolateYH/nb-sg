import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { newMob } from '../server/spawner'
import { runTick } from '../server/loop'
import { CLASSES } from '../shared/classes'
import type { CastEvent, ServerMsg } from '../shared/protocol'
import type { ClassId, Command, MobState } from '../shared/types'

/**
 * 第 2 轮之前每职业只有一招，测试里写的是 CLASSES[x].skill。
 * 现在招式在 moves 里，那一招各自落在这些槽位上：
 * 剑荡八荒 6 / 霸王斧 0 / 狂炎涌 1 / 真元入体 1 / 灵脉结络 0 / 箭阵 0。
 * 顺带记下各自的解锁等级 —— resolvePlayerAction 会查 move.level > p.level。
 */
const SKILL_SLOT: Record<ClassId, number> = {
  jianshi: 6, haojie: 0, yinyangshi: 1, xianshushi: 1, huanling: 0, youxia: 0,
}
const SKILL_LEVEL: Record<ClassId, number> = {
  jianshi: 25, haojie: 1, yinyangshi: 1, xianshushi: 5, huanling: 5, youxia: 1,
}


/**
 * 出招广播（cast 事件）。客户端靠它给「别人」放的技能画特效，
 * 所以这里关心三件事：该发的时候发了、坐标朝向落点足以还原真实判定范围、
 * 不该发的时候（没学会 / 死了 / 还在蓄气）一个都别发。
 */

function ctx(id: string, inbox: ServerMsg[]): ClientCtx {
  return {
    id, token: id,
    send: (m) => inbox.push(m),
    // 广播现在只序列化一次、走 sendRaw（见 server/room.ts）。
    // 转回 inbox 才能继续断言广播出去的内容
    sendRaw: (j) => inbox.push(JSON.parse(j) as ServerMsg),
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function casts(inbox: ServerMsg[]): CastEvent[] {
  return inbox
    .filter((m): m is Extract<ServerMsg, { t: 'events' }> => m.t === 'events')
    .flatMap((m) => m.evs)
    .filter((ev): ev is CastEvent => ev.type === 'cast')
}

let seq = 0
/** 命令只喂第一个子步，其余喂 null —— 与真实输入流一致 */
function feed(c: ClientCtx, cmd: Command | null, n = 3): void {
  for (let i = 0; i < n; i++) {
    c.inputQueue.push({ seq: seq++, cmd: i === 0 ? cmd : null })
  }
}

/** 在玩家正东 40px 处放一只怪，锁定制的普攻需要有东西可锁 */
function putMobNear(room: Room, x: number, y: number): MobState {
  const m = newMob({ id: 'mt', type: 'zhuyeqing', x, y })
  m.x = x + 40
  m.y = y
  room.mobs.set(m.id, m)
  return m
}

/** 建房 + 站定：先空跑几 tick，之后玩家不动，事件坐标才有确定值可断言 */
function setup(cls: ClassId, withMob = false) {
  const room = new Room()
  const inbox: ServerMsg[] = []
  const c = ctx('p1', inbox)
  const p = newPlayer('p1', '甲', cls, room.map)
  // 等级拉到那一招的解锁门槛
  p.level = SKILL_LEVEL[cls]
  room.addPlayer(p, c)
  for (let i = 0; i < 20; i++) runTick(room)
  inbox.length = 0
  const m = withMob ? putMobNear(room, p.x, p.y) : null
  return { room, p, c, inbox, m }
}

describe('出招广播 cast 事件', () => {
  it('普攻发一条 cast，坐标就是出招瞬间的玩家圆心', () => {
    const { room, p, c, inbox, m } = setup('jianshi', true)
    const { x, y } = p

    feed(c, { type: 'attackTarget', id: m!.id })
    runTick(room)

    const evs = casts(inbox)
    expect(evs).toHaveLength(1)
    expect(evs[0]).toMatchObject({
      type: 'cast', playerId: 'p1', cls: 'jianshi', slot: -1,
    })
    expect(evs[0].x).toBeCloseTo(x, 1)
    expect(evs[0].y).toBeCloseTo(y, 1)
  })

  it('事件带的是圆心与弧度朝向，非 ground_aoe 不带落点', () => {
    const { room, p, c, inbox, m } = setup('haojie', true)
    const spec = CLASSES.haojie.attack.spec
    if (spec.kind !== 'targeted') throw new Error('应为 targeted')
    const px = p.x
    const py = p.y

    feed(c, { type: 'attackTarget', id: m!.id })
    runTick(room)

    const ev = casts(inbox)[0]
    expect(ev.x).toBeCloseTo(px, 1)
    expect(ev.y).toBeCloseTo(py, 1)
    // 怪在正东，出手时朝向转过去 → 0 弧度
    expect(ev.facing).toBeCloseTo(0, 2)
    expect(ev.tx).toBeUndefined()
    expect(ev.ty).toBeUndefined()
  })

  it('技能发的 cast 带着槽位 —— 客户端据此取 spec 画特效', () => {
    const { room, m, c, inbox } = setup('jianshi', true)
    // targeted 技能要先锁定目标（见 shared/sim.ts），锁定引发的普攻不算进断言。
    // 25 级的普攻一下就打死竹叶青（死了 targetId 会被清掉），先把怪垫厚
    m!.hp = 99999
    feed(c, { type: 'attackTarget', id: m!.id })
    runTick(room)
    inbox.length = 0
    feed(c, { type: 'cast', slot: 0 })
    runTick(room)

    const evs = casts(inbox)
    expect(evs).toHaveLength(1)
    expect(evs[0].slot).toBe(0)
  })

  it('自动锁定：cast 自带 targetId 时服务端就地锁上并结算，不需要先发 attackTarget', () => {
    const { room, m, c, inbox } = setup('jianshi', true)
    m!.hp = 99999
    const before = m!.hp
    feed(c, { type: 'cast', slot: 0, targetId: m!.id })
    runTick(room)

    expect(room.players.get('p1')!.targetId).toBe(m!.id)
    expect(casts(inbox).some((ev) => ev.slot === 0)).toBe(true)
    expect(m!.hp).toBeLessThan(before)
  })

  it('自动锁定给的 id 不存在时打不到任何东西 —— 目标由客户端挑，服务端照旧要查', () => {
    const { room, m, c, inbox } = setup('jianshi', true)
    m!.hp = 99999
    const before = m!.hp
    feed(c, { type: 'cast', slot: 0, targetId: '不存在的怪' })
    runTick(room)

    // 闸门只看「有没有锁」，所以 cast 事件会发、CD 也会扣（与手动锁一只
    // 刚死的怪完全同构）；关键是不该崩、不该有伤害落到别人头上，
    // 而那个悬空的锁定在下一个子步就被 applyInputs 清掉了（loop.ts:86）
    expect(room.players.get('p1')!.targetId).toBeNull()
    // 旁边那只怪一点血都不该掉（它反过来咬玩家那一下不算，所以只看 hp）
    expect(m!.hp).toBe(before)
  })

  it('等级不够那一招时不发 cast——否则客户端会给一个没结算的招画特效', () => {
    const { room, p, c, inbox } = setup('jianshi')
    // 剑荡八荒是官方 25 级，压回 1 级
    p.level = 1
    feed(c, { type: 'cast', slot: 6 })
    runTick(room)

    expect(casts(inbox)).toHaveLength(0)
  })

  it('死亡的玩家不发 cast', () => {
    const { room, p, c, inbox, m } = setup('jianshi', true)
    p.dead = true
    p.hp = 0
    p.respawn = 99

    feed(c, { type: 'attackTarget', id: m!.id })
    runTick(room)

    expect(casts(inbox)).toHaveLength(0)
  })

  it('狂炎涌：蓄气全程不发，落地判定那一刻才发一条，并带上落点', () => {
    const { room, p, c, inbox } = setup('yinyangshi')
    const spec = CLASSES.yinyangshi.moves[1].spec
    if (spec.kind !== 'ground_aoe') throw new Error('应为 ground_aoe')
    const landing = { x: p.x + 150, y: p.y + 30 }

    feed(c, { type: 'cast', slot: 1, ...landing })
    runTick(room)
    // 起手这一 tick 只进入蓄气，不该有任何出招表现
    expect(p.castRemain).toBeGreaterThan(0)
    expect(casts(inbox)).toHaveLength(0)

    // 蓄气走完
    for (let i = 0; i < 40 && p.castRemain > 0; i++) runTick(room)
    expect(p.castRemain).toBe(0)

    const evs = casts(inbox)
    expect(evs).toHaveLength(1)
    expect(evs[0]).toMatchObject({ cls: 'yinyangshi', slot: 1 })
    expect(evs[0].x).toBeCloseTo(p.x, 1)
    // 落点由点击决定，必须原样带出来——客户端不能再从 facing 反推
    expect(evs[0].tx).toBeCloseTo(landing.x, 1)
    expect(evs[0].ty).toBeCloseTo(landing.y, 1)
  })

  it('同房间的其他玩家也收得到——远端特效就靠这条', () => {
    const room = new Room()
    const inboxA: ServerMsg[] = []
    const inboxB: ServerMsg[] = []
    const ca = ctx('pa', inboxA)
    const cb = ctx('pb', inboxB)
    const pa = newPlayer('pa', '甲', 'jianshi', room.map)
    room.addPlayer(pa, ca)
    room.addPlayer(newPlayer('pb', '乙', 'xianshushi', room.map), cb)
    for (let i = 0; i < 20; i++) runTick(room)
    inboxA.length = 0
    inboxB.length = 0
    const m = putMobNear(room, pa.x, pa.y)

    feed(ca, { type: 'attackTarget', id: m.id })
    runTick(room)

    expect(casts(inboxA)).toHaveLength(1)
    expect(casts(inboxB)).toHaveLength(1)
    expect(casts(inboxB)[0].playerId).toBe('pa')
  })

  it('一次 tick 里同一个人不会因为 3 个子步就发 3 条（冷却挡住）', () => {
    const { room, c, inbox, m } = setup('haojie', true)
    feed(c, { type: 'attackTarget', id: m!.id }, 3)
    runTick(room)
    expect(casts(inbox)).toHaveLength(1)
  })
})
