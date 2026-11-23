import { describe, it, expect } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'
import { attachConnection } from '../server/net'
import { AttemptLimiter, type ConnectionLimits } from '../server/infrastructure/attemptLimiter'
import { FakeWebSocket, join } from './net.testkit'

function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function limits(): ConnectionLimits {
  const now = () => 0
  return {
    connects: new AttemptLimiter({ burst: 100, perSec: 0, now }),
    joins: new AttemptLimiter({ burst: 3, perSec: 0, now }),
  }
}

function fullRoom(): Room {
  const room = new Room()
  for (let i = 0; i < 20; i++) {
    room.addPlayer(newPlayer(`p${i}`, '甲', 'jianshi', room.map), ctx(`p${i}`))
  }
  return room
}

function errorCode(ws: FakeWebSocket): string {
  const m = ws.received.find((x) => (x as { t?: string }).t === 'error') as { code?: string } | undefined
  return m?.code ?? ''
}

describe('入场频率闸的顺序', () => {
  it('房间满时每次都回 ROOM_FULL，不会被 join 配额挡成 TOO_MANY_ATTEMPTS', () => {
    const room = fullRoom()
    const shared = limits()
    const codes: string[] = []
    for (let i = 0; i < 6; i++) {
      const ws = new FakeWebSocket()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      attachConnection(room, ws as any, { limits: shared })
      join(ws, { token: 'same-token' })
      codes.push(errorCode(ws))
    }
    expect(codes).toEqual(Array(6).fill('ROOM_FULL'))
  })
})
