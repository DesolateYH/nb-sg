import { describe, expect, it } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleDuelAccept, handleDuelLeave, handleDuelRequest } from '../server/net'
import { tickDuels } from '../server/combatResolve'
import type { GameEvent } from '../shared/protocol'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function roomWith(ids: string[]): Room {
  const room = new Room()
  for (const id of ids) {
    const p = newPlayer(id, `${id}甲`, 'jianshi', room.map)
    room.addPlayer(p, ctx(id))
  }
  return room
}

function startDuel(room: Room, a = 'a', b = 'b'): void {
  handleDuelRequest(room, a, b)
  handleDuelAccept(room, b)
}

function idsOfText(room: Room, part: string): string[] {
  // 参与者既收到自己的详细通知、又收到全场播报，这里只关心「谁都看到了」
  return [...new Set(room.events
    .filter((e): e is Extract<GameEvent, { type: 'notice' }> => (
      e.type === 'notice' && e.text.includes(part)
    ))
    .map((e) => e.playerId))].sort()
}

describe('切磋全场播报', () => {
  it('开场时全场（含双方）都知道谁和谁切磋', () => {
    const room = roomWith(['a', 'b', 'c', 'd'])
    room.events = []
    startDuel(room)
    expect(idsOfText(room, '开始切磋')).toEqual(['a', 'b', 'c', 'd'])
  })

  it('收手时全场都知道这场切磋结束了', () => {
    const room = roomWith(['a', 'b', 'c', 'd'])
    startDuel(room)
    room.events = []
    handleDuelLeave(room, 'b')
    expect(idsOfText(room, '切磋结束')).toEqual(['a', 'b', 'c', 'd'])
  })

  it('时间到自动收场时全场都收到播报', () => {
    const room = roomWith(['a', 'b', 'c'])
    startDuel(room)
    room.duels.get('a')!.remain = 0
    room.events = []
    tickDuels(room)
    expect(idsOfText(room, '切磋时间到')).toEqual(['a', 'b', 'c'])
  })

  it('没在切磋的人收手不产生全场播报', () => {
    const room = roomWith(['a', 'b', 'c'])
    room.events = []
    handleDuelLeave(room, 'a')
    expect(idsOfText(room, '切磋结束')).toEqual([])
  })

  it('切磋中有人离场，收场播报覆盖全场（含正在离场者，其连接即将关闭）', () => {
    const room = roomWith(['a', 'b', 'c'])
    startDuel(room)
    room.events = []
    room.removePlayer('b')
    expect(idsOfText(room, '切磋结束')).toEqual(['a', 'b', 'c'])
    expect(room.duels.size).toBe(0)
  })
})
