import { describe, it, expect, vi } from 'vitest'
import { Room, newPlayer, type ClientCtx } from '../server/room'

function ctx(id: string, sendRaw: (json: string) => void): ClientCtx {
  return {
    id, token: id, send: () => {}, sendRaw,
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}

function setup() {
  const room = new Room()
  room.addPlayer(newPlayer('a', '甲', 'jianshi', room.map), ctx('a', () => { throw new Error('socket race') }))
  const secondSend = vi.fn()
  room.addPlayer(newPlayer('b', '乙', 'jianshi', room.map), ctx('b', secondSend))
  return { room, secondSend }
}

describe('房间广播的发送隔离', () => {
  it('某个客户端 sendRaw 抛错时不打断其余客户端', () => {
    const { room, secondSend } = setup()
    expect(() => room.broadcast({ t: 'events', evs: [] })).not.toThrow()
    expect(secondSend).toHaveBeenCalledTimes(1)
  })

  it('正常广播发给全部客户端', () => {
    const room = new Room()
    const a = vi.fn()
    const b = vi.fn()
    room.addPlayer(newPlayer('a', '甲', 'jianshi', room.map), ctx('a', a))
    room.addPlayer(newPlayer('b', '乙', 'jianshi', room.map), ctx('b', b))
    room.broadcast({ t: 'events', evs: [] })
    expect(a).toHaveBeenCalledTimes(1)
    expect(b).toHaveBeenCalledTimes(1)
  })
})
