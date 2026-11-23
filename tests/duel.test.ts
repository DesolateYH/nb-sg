import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import {
  handleDuelAccept, handleDuelLeave, handleDuelRequest,
} from '../server/net'
import {
  resolvePlayerAction, stepProjectiles, tickDuels,
} from '../server/combatResolve'
import { spawnAllMobs } from '../server/spawner'
import {
  DUEL_MAX_S, DUEL_MIN_HP, DUEL_RANGE, duelDamage, duelOver,
} from '../shared/duel'
import { TICK_DT } from '../shared/constants'
import { parseClientMsg } from '../shared/protocol'
import type { ClassId } from '../shared/types'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function setup(p1Cls: ClassId = 'jianshi') {
  const room = new Room()
  spawnAllMobs(room)
  const a = newPlayer('p1', '甲', p1Cls, room.map)
  const b = newPlayer('p2', '乙', 'haojie', room.map)
  room.addPlayer(a, ctx('p1'))
  room.addPlayer(b, ctx('p2'))
  a.x = 1200; a.y = 1200
  b.x = 1240; b.y = 1200
  return { room, a, b }
}

function start(room: Room): void {
  handleDuelRequest(room, 'p1', 'p2')
  handleDuelAccept(room, 'p2')
}

function noticed(room: Room, part: string): boolean {
  return room.events.some((e) => e.type === 'notice' && e.text.includes(part))
}

describe('duelDamage / duelOver', () => {
  it('打到 1 就不再扣 —— 切磋打不死人这件事要在数值上也成立', () => {
    expect(duelDamage(10, 3)).toBe(3)
    expect(duelDamage(10, 100)).toBe(9)
    expect(duelDamage(DUEL_MIN_HP, 50)).toBe(0)
  })

  it('到 1 判结束', () => {
    expect(duelOver(2)).toBe(false)
    expect(duelOver(1)).toBe(true)
  })

  it('NaN 不穿透到血量 —— Math.max(0, NaN) 是 NaN，会击穿到 1 的保证', () => {
    expect(duelDamage(10, NaN)).toBe(0)
    expect(duelDamage(NaN, 5)).toBe(0)
    // 有限数值行为不变
    expect(duelDamage(10, 3)).toBe(3)
    expect(duelDamage(10, 100)).toBe(9)
  })
})

describe('开打', () => {
  it('要双方点头 —— 单方面请求不算开始，不然就成了偷袭', () => {
    const { room } = setup()
    handleDuelRequest(room, 'p1', 'p2')
    expect(room.duelOf('p1')).toBeNull()
    handleDuelAccept(room, 'p2')
    expect(room.duelOf('p1')?.foeId).toBe('p2')
    expect(room.duelOf('p2')?.foeId).toBe('p1')
  })

  it('没人请求时接受不了', () => {
    const { room } = setup()
    handleDuelAccept(room, 'p2')
    expect(room.duelOf('p2')).toBeNull()
  })

  it('离得远发起不了', () => {
    const { room, b } = setup()
    b.x = 1200 + DUEL_RANGE + 50
    handleDuelRequest(room, 'p1', 'p2')
    handleDuelAccept(room, 'p2')
    expect(room.duelOf('p1')).toBeNull()
    expect(noticed(room, '太远')).toBe(true)
  })

  it('不能和自己切磋', () => {
    const { room } = setup()
    handleDuelRequest(room, 'p1', 'p1')
    handleDuelAccept(room, 'p1')
    expect(room.duelOf('p1')).toBeNull()
  })

  it('死人不能切磋', () => {
    const { room, b } = setup()
    b.dead = true
    handleDuelRequest(room, 'p1', 'p2')
    handleDuelAccept(room, 'p2')
    expect(room.duelOf('p1')).toBeNull()
  })

  it('记下开打那一刻的血 —— 结束时要还原到它', () => {
    const { room, a } = setup()
    a.hp = 77
    start(room)
    expect(room.duelOf('p1')!.hp0).toBe(77)
  })

  it('应战时走远了不该吞掉邀请 —— 校验失败时邀请要留着，走回来还能应战', () => {
    const { room, b } = setup()
    handleDuelRequest(room, 'p1', 'p2')
    expect(room.duelInvites.get('p2')).toBe('p1')
    // 发起之后、应战之前走远了：这一道距离闸会失败
    b.x = 1200 + DUEL_RANGE + 50
    handleDuelAccept(room, 'p2')
    expect(room.duelOf('p1')).toBeNull()
    expect(noticed(room, '太远')).toBe(true)
    // 邀请不该被这一次失败消费掉
    expect(room.duelInvites.get('p2')).toBe('p1')
    // 走回来之后同一封邀请还能接着应战
    b.x = 1240
    handleDuelAccept(room, 'p2')
    expect(room.duelOf('p1')?.foeId).toBe('p2')
  })
})

describe('对打', () => {
  it('普攻打得到对手，血会掉', () => {
    const { room, b } = setup()
    start(room)
    const before = b.hp
    room.players.get('p1')!.targetId = 'p2'
    resolvePlayerAction(room, room.players.get('p1')!, -1)
    expect(b.hp).toBeLessThan(before)
  })

  // 游侠/阴阳士/仙术士/唤灵的普攻都是弹丸，锁定的却是玩家 id ——
  // 只在 room.mobs 里找目标的话，出招动画与 CD 都走了，弹丸却不出膛
  it('弹丸职业的普攻也能打到切磋对手 —— 锁定玩家 id 时弹丸要出膛', () => {
    const { room, a, b } = setup('youxia')
    start(room)
    a.x = 1200; a.y = 1200
    b.x = 1240; b.y = 1200
    a.targetId = 'p2'
    const before = b.hp
    resolvePlayerAction(room, a, -1)
    expect(room.projectiles.size).toBe(1)
    for (let i = 0; i < 200 && room.projectiles.size > 0; i++) stepProjectiles(room)
    expect(room.projectiles.size).toBe(0)
    expect(b.hp).toBeLessThan(before)
  })

  // 弹丸不只是「出膛」就算数：切磋对手会走位，直线飞行的话
  // 200px 外横着走两步就躲开了，弹丸只会白白超程消失
  it('弹丸要追着切磋对手转向 —— 直线飞行的话会让对手走位躲掉', () => {
    const { room, a, b } = setup('youxia')
    start(room)
    a.x = 1200; a.y = 1200
    b.x = 1400; b.y = 1200
    a.targetId = 'p2'
    const before = b.hp
    resolvePlayerAction(room, a, -1)
    expect(room.projectiles.size).toBe(1)
    // 对手横向匀速走开（210 px/s，和玩家移速同档），弹丸速度 520 追得上
    for (let i = 0; i < 200 && room.projectiles.size > 0; i++) {
      b.y += 210 * TICK_DT
      stepProjectiles(room)
    }
    expect(room.projectiles.size).toBe(0)
    expect(b.hp).toBeLessThan(before)
  })

  it('**打不死**：血最低到 1，然后判结束、双方还原', () => {
    const { room, a, b } = setup()
    a.hp = 90
    b.hp = 3
    start(room)
    room.players.get('p1')!.targetId = 'p2'
    for (let i = 0; i < 30; i++) {
      if (room.duelOf('p1') === null) break
      resolvePlayerAction(room, room.players.get('p1')!, -1)
    }
    expect(b.dead).toBe(false)
    expect(room.duelOf('p1')).toBeNull()
    // 还原到开打那一刻，不是还原到满 —— 满血的话残血的人拉个人切磋就回满了
    expect(a.hp).toBe(90)
    expect(b.hp).toBe(3)
  })

  it('没在切磋时打不到别的玩家 —— 新加的那几段循环体一次都不该跑', () => {
    const { room, b } = setup()
    const before = b.hp
    room.players.get('p1')!.targetId = 'p2'
    resolvePlayerAction(room, room.players.get('p1')!, -1)
    expect(b.hp).toBe(before)
  })

  it('切磋不影响打怪 —— 同一招照样能打到范围里的怪', () => {
    const { room, a } = setup()
    start(room)
    const m = [...room.mobs.values()][0]
    m.x = a.x + 20
    m.y = a.y
    const before = m.hp
    a.targetId = m.id
    resolvePlayerAction(room, a, -1)
    expect(m.hp).toBeLessThan(before)
  })
})

describe('收场', () => {
  it('主动退出就结束，双方都还原', () => {
    const { room, a, b } = setup()
    a.hp = 80
    b.hp = 60
    start(room)
    a.hp = 20
    b.hp = 10
    handleDuelLeave(room, 'p1')
    expect(room.duelOf('p1')).toBeNull()
    expect(room.duelOf('p2')).toBeNull()
    expect(a.hp).toBe(80)
    expect(b.hp).toBe(60)
  })

  it('超时自动结束 —— 挂着不打的话对方永远走不掉', () => {
    const { room } = setup()
    start(room)
    for (let i = 0; i < Math.ceil(DUEL_MAX_S / TICK_DT) + 2; i++) tickDuels(room)
    expect(room.duelOf('p1')).toBeNull()
    expect(noticed(room, '结束')).toBe(true)
  })

  it('中途没到时间不会自己结束', () => {
    const { room } = setup()
    start(room)
    tickDuels(room)
    expect(room.duelOf('p1')).not.toBeNull()
  })

  it('被怪打死也结束 —— 尸体不该还挂着一场切磋', () => {
    const { room, b } = setup()
    start(room)
    b.dead = true
    tickDuels(room)
    expect(room.duelOf('p1')).toBeNull()
  })

  it('断线自动收场', () => {
    const { room } = setup()
    start(room)
    room.removePlayer('p2')
    expect(room.duelOf('p1')).toBeNull()
  })

  it('还原的血不会超过上限 —— 开打时穿着甲、打完脱了的极端情况', () => {
    const { room, a, b } = setup()
    a.hp = a.maxHp
    start(room)
    a.hp = 10
    a.maxHp = 50
    handleDuelLeave(room, 'p2')
    expect(a.hp).toBeLessThanOrEqual(a.maxHp)
  })
})

describe('协议校验', () => {
  const parse = (o: unknown) => parseClientMsg(JSON.stringify(o))

  it('收正常的三条', () => {
    expect(parse({ t: 'duelRequest', id: 'abc' })).toEqual({ t: 'duelRequest', id: 'abc' })
    expect(parse({ t: 'duelAccept' })).toEqual({ t: 'duelAccept' })
    expect(parse({ t: 'duelLeave' })).toEqual({ t: 'duelLeave' })
  })

  it('id 非法一律拒', () => {
    expect(parse({ t: 'duelRequest', id: 3 })).toBeNull()
    expect(parse({ t: 'duelRequest', id: '' })).toBeNull()
  })
})
