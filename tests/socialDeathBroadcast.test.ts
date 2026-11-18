import { describe, expect, it } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import * as cr from '../server/combatResolve'

const hurtPlayer = (
  cr as unknown as { hurtPlayer?: (room: Room, p: ReturnType<typeof newPlayer>, amount: number) => void }
).hurtPlayer

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function roomWith(names: [string, string][]): Room {
  const room = new Room()
  for (const [id, nickname] of names) {
    room.addPlayer(newPlayer(id, nickname, 'jianshi', room.map), ctx(id))
  }
  return room
}

const notices = (room: Room): { playerId: string; text: string }[] => room.events
  .filter((e) => e.type === 'notice')
  .map((e) => ({ playerId: e.playerId, text: e.text } as const))

describe('玩家死亡的全场播报', () => {
  it('房间提供逐人推送的全局通知', () => {
    const room = roomWith([['a', '甲'], ['b', '乙']])
    const withNoticeAll = room as Room & { noticeAll?: (text: string) => void }
    expect(typeof withNoticeAll.noticeAll).toBe('function')
    room.events = []
    withNoticeAll.noticeAll!('测试播报')
    expect(notices(room)).toEqual([
      { playerId: 'a', text: '测试播报' },
      { playerId: 'b', text: '测试播报' },
    ])
  })

  it('有人倒下时，在场所有人都收到带昵称的播报', () => {
    const room = roomWith([['a', '甲'], ['b', '乙']])
    const victim = room.players.get('a')!
    victim.hp = 5
    room.events = []

    expect(typeof hurtPlayer).toBe('function')
    hurtPlayer!(room, victim, 10)

    expect(victim.dead).toBe(true)
    expect(notices(room)).toEqual([
      { playerId: 'a', text: '甲 倒下了' },
      { playerId: 'b', text: '甲 倒下了' },
    ])
  })

  it('没打死只是掉血时不播报', () => {
    const room = roomWith([['a', '甲'], ['b', '乙']])
    room.players.get('a')!.hp = 50
    room.events = []

    expect(typeof hurtPlayer).toBe('function')
    hurtPlayer!(room, room.players.get('a')!, 10)

    expect(notices(room)).toEqual([])
  })

  it('已经躺着的人再挨打不会重复播报', () => {
    const room = roomWith([['a', '甲'], ['b', '乙']])
    const victim = room.players.get('a')!
    victim.dead = true
    room.events = []

    expect(typeof hurtPlayer).toBe('function')
    hurtPlayer!(room, victim, 10)

    expect(notices(room)).toEqual([])
  })

  it('房间里只有自己时也能收到播报', () => {
    const room = roomWith([['a', '甲']])
    room.players.get('a')!.hp = 5
    room.events = []

    expect(typeof hurtPlayer).toBe('function')
    hurtPlayer!(room, room.players.get('a')!, 10)

    expect(notices(room)).toEqual([{ playerId: 'a', text: '甲 倒下了' }])
  })
})
