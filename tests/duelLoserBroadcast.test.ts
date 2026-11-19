import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { handleDuelRequest, handleDuelAccept } from '../server/net'
import { resolvePlayerAction } from '../server/combatResolve'
import type { GameEvent } from '../shared/protocol'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

describe('切磋分出胜负的全场播报', () => {
  it('把人打到认输时，旁观者也知道谁赢了谁', () => {
    const room = new Room()
    for (const id of ['a', 'b', 'c']) {
      room.addPlayer(newPlayer(id, `${id}甲`, 'jianshi', room.map), ctx(id))
    }
    handleDuelRequest(room, 'a', 'b')
    handleDuelAccept(room, 'b')
    const loser = room.players.get('b')!
    loser.hp = 1
    const attacker = room.players.get('a')!
    attacker.targetId = 'b'
    room.events = []

    resolvePlayerAction(room, attacker, -1, loser.x, loser.y)

    const spectator = room.events
      .filter((e): e is Extract<GameEvent, { type: 'notice' }> =>
        e.type === 'notice' && e.playerId === 'c')
      .map((e) => e.text)
    expect(spectator.some((t) => t.includes('b甲'))).toBe(true)
    expect(spectator.some((t) => t.includes('a甲'))).toBe(true)
  })
})
