import { describe, it, expect } from 'vitest'
import { parseClientMsg } from '../shared/protocol'
import { MAX_INPUT_SEQ } from '../shared/constants'
import { Room } from '../server/room'
import { attachConnection } from '../server/net'
import { FakeWebSocket, join } from './net.testkit'

const MAX = Number.MAX_SAFE_INTEGER

function wrap(seq: number): string {
  return JSON.stringify({ t: 'input', inputs: [{ seq, cmd: null }] })
}

describe('输入 seq 的上界', () => {
  it('MAX_SAFE_INTEGER 本身也必须拒绝：它会 pin 死去重基准', () => {
    expect(parseClientMsg(wrap(MAX))).toBeNull()
    // 边界内侧仍然合法，别把正常上限也砍掉
    expect(parseClientMsg(wrap(MAX_INPUT_SEQ - 1))).not.toBeNull()
    // 接近安全整数上界但仍越过协议上界的帧同样拒 —— 它照样能 pin 死去重基准
    expect(parseClientMsg(wrap(MAX - 1))).toBeNull()
  })

  it('毒 seq 得到明确的 BAD_MESSAGE，而不是静默把去重基准顶死', () => {
    const room = new Room()
    const ws = new FakeWebSocket()
    attachConnection(room, ws as never)
    join(ws)
    const id = (ws.last() as { playerId: string }).playerId
    const c = room.clients.get(id)!

    ws.emit('message', wrap(MAX))
    expect(ws.last()).toMatchObject({ t: 'error', code: 'BAD_MESSAGE' })
    // 被挡在协议层，没有带着顶格 seq 混进去重基准
    expect(c.lastSeqAccepted).toBe(-1)
  })
})
