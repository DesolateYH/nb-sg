import { describe, it, expect } from 'vitest'
import { parseClientMsg } from '../shared/protocol'
import { MAX_INPUT_SEQ } from '../shared/constants'
import { Room } from '../server/room'
import { attachConnection } from '../server/net'
import { FakeWebSocket, join, sendMsg } from './net.testkit'

const wrap = (seq: number): string => JSON.stringify({ t: 'input', inputs: [{ seq, cmd: null }] })

describe('输入 seq 的协议上界', () => {
  it('接近 MAX_SAFE_INTEGER 的 seq 被拒，不能把收包水位顶到顶格', () => {
    expect(parseClientMsg(wrap(MAX_INPUT_SEQ))).toBeNull()
    expect(parseClientMsg(wrap(Number.MAX_SAFE_INTEGER - 1))).toBeNull()
    expect(parseClientMsg(wrap(MAX_INPUT_SEQ - 1))).not.toBeNull()
  })

  it('带毒 seq 的帧让连接当场断开，而不是悄悄接受再砖掉它', () => {
    const room = new Room()
    const ws = new FakeWebSocket()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    attachConnection(room, ws as any)
    join(ws)
    sendMsg(ws, { t: 'input', inputs: [{ seq: Number.MAX_SAFE_INTEGER - 1, cmd: null }] })
    expect(ws.closed).toBe(true)
  })
})
