import { describe, it, expect } from 'vitest'
import { Room } from '../server/room'
import { attachConnection } from '../server/net'
import { MAX_CLIENT_MSG_BYTES, MAX_INPUT_SEQ, MAX_SKILL_SLOTS, WS_MAX_PAYLOAD_BYTES } from '../shared/constants'
import { parseClientMsg } from '../shared/protocol'
import { FakeWebSocket, join } from './net.testkit'

/* eslint-disable @typescript-eslint/no-explicit-any */

/** 按 parseClientMsg 自己的上界构造的最大合法消息，见 scripts/measure-connection.mjs */
function largestLegalInput(): string {
  return JSON.stringify({
    t: 'input',
    inputs: Array.from({ length: 60 }, () => ({
      // seq 上界 MAX_INPUT_SEQ 本身已被协议拒绝（毒包守卫），取最大的合法值
      seq: MAX_INPUT_SEQ - 1,
      cmd: {
        type: 'cast', slot: MAX_SKILL_SLOTS - 1,
        x: -1234.5678901234567, y: -1234.5678901234567,
        targetId: 'x'.repeat(64),
      },
    })),
  })
}

describe('消息大小上限', () => {
  it('上限必须容得下协议自己接受的最大消息，否则正常玩家会被判成消息非法', () => {
    const raw = largestLegalInput()
    // 先证明它真的合法 —— 不然「容得下」就无从谈起
    expect(parseClientMsg(raw)).not.toBeNull()
    expect(Buffer.byteLength(raw)).toBeLessThan(MAX_CLIENT_MSG_BYTES)
  })

  it('最大的那条合法消息发得进来，不被大小拒掉', () => {
    const room = new Room()
    const ws = new FakeWebSocket()
    attachConnection(room, ws as any)
    join(ws)
    ws.emit('message', largestLegalInput())
    // 只要没被踢出去就说明这一关过了；这条输入本身的效果由别的用例管
    expect(ws.closed).toBe(false)
    expect((ws.last() as { t: string }).t).toBe('welcome')
  })

  it('超过上限的消息回 BAD_MESSAGE 再断，而不是先拼成字符串再解析', () => {
    const room = new Room()
    const ws = new FakeWebSocket()
    attachConnection(room, ws as any)
    join(ws)
    // 内容本身完全合法，只是太长 —— 拒的理由只能是长度
    ws.emit('message', JSON.stringify({ t: 'chat', text: 'x'.repeat(MAX_CLIENT_MSG_BYTES) }))

    const msg = ws.last() as { t: string; code: string }
    expect(msg.t).toBe('error')
    expect(msg.code).toBe('BAD_MESSAGE')
    expect(ws.closed).toBe(true)
  })

  it('帧层硬顶高于应用层上限：中间那一段留给「回得出一句可读的话」', () => {
    expect(WS_MAX_PAYLOAD_BYTES).toBeGreaterThan(MAX_CLIENT_MSG_BYTES)
  })
})
