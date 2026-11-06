import { describe, it, expect } from 'vitest'
import { Room } from '../server/room'
import { attachConnection } from '../server/net'
import { AttemptLimiter, type ConnectionLimits } from '../server/infrastructure/attemptLimiter'
import {
  CONNECT_BURST, CONNECT_PER_SEC, JOIN_ATTEMPT_BURST, JOIN_ATTEMPT_PER_SEC, ROOM_CAPACITY,
} from '../shared/constants'
import { errorRetry } from '../shared/protocol'
import { FakeWebSocket, join } from './net.testkit'

/* eslint-disable @typescript-eslint/no-explicit-any */

function defaultLimits(now?: () => number): ConnectionLimits {
  return {
    connects: new AttemptLimiter({ burst: CONNECT_BURST, perSec: CONNECT_PER_SEC, now }),
    joins: new AttemptLimiter({ burst: JOIN_ATTEMPT_BURST, perSec: JOIN_ATTEMPT_PER_SEC, now }),
  }
}

/** 建一条连接并（可选）入场，返回这条连接最后收到的那条消息 */
function connect(
  room: Room, limits: ConnectionLimits, address: string,
  opts: { token?: string; noJoin?: boolean } = {},
): { ws: FakeWebSocket; last: () => { t: string; code?: string } } {
  const ws = new FakeWebSocket()
  attachConnection(room, ws as any, { address, limits })
  if (!opts.noJoin) join(ws, { token: opts.token })
  return { ws, last: () => ws.last() as { t: string; code?: string } }
}

describe('建连频率闸不误伤同一网络下的合法玩家', () => {
  it('同一个出口地址后面的一满房玩家依次入场，一个都不被拒', () => {
    // 家庭 NAT / 公司出口后面的人在服务端看来是同一个地址。
    // 这一条不成立的话，两个室友一起玩就会有一个进不来
    const room = new Room()
    const limits = defaultLimits()
    for (let i = 0; i < ROOM_CAPACITY; i++) {
      const c = connect(room, limits, '203.0.113.7')
      expect(c.last().t).toBe('welcome')
    }
    expect(room.players.size).toBe(ROOM_CAPACITY)
  })

  it('服务器重启回来那一刻，同一地址的 20 个人同时重连也进得来', () => {
    const room = new Room()
    const limits = defaultLimits()
    const tokens: string[] = []
    for (let i = 0; i < ROOM_CAPACITY; i++) {
      const c = connect(room, limits, '203.0.113.7')
      tokens.push((c.ws.last() as { token: string }).token)
      c.ws.emit('close')
    }
    for (const token of tokens) {
      const c = connect(room, limits, '203.0.113.7', { token })
      expect(c.last().t).toBe('welcome')
    }
  })
})

describe('建连频率闸', () => {
  it('建连容量为零时第一条连接也被拒绝', () => {
    const room = new Room()
    const limits: ConnectionLimits = {
      connects: new AttemptLimiter({ burst: 0, perSec: 0 }),
      joins: new AttemptLimiter({ burst: 10, perSec: 1 }),
    }

    const blocked = connect(room, limits, '203.0.113.7')

    expect(blocked.last()).toMatchObject({ t: 'error', code: 'TOO_MANY_ATTEMPTS' })
    expect(room.players.size).toBe(0)
  })

  it('超出桶容量之后回 TOO_MANY_ATTEMPTS 并断开', () => {
    const room = new Room()
    const limits: ConnectionLimits = {
      connects: new AttemptLimiter({ burst: 2, perSec: 1 }),
      joins: new AttemptLimiter({ burst: 10, perSec: 1 }),
    }
    connect(room, limits, '203.0.113.7', { noJoin: true })
    connect(room, limits, '203.0.113.7', { noJoin: true })
    const third = connect(room, limits, '203.0.113.7', { noJoin: true })
    expect(third.last()).toMatchObject({ t: 'error', code: 'TOO_MANY_ATTEMPTS' })
    expect(third.ws.closed).toBe(true)
  })

  it('被限流的连接连消息都不再处理 —— 挡下的连接不该还能占房间名额', () => {
    const room = new Room()
    const limits: ConnectionLimits = {
      connects: new AttemptLimiter({ burst: 1, perSec: 0 }),
      joins: new AttemptLimiter({ burst: 10, perSec: 1 }),
    }
    connect(room, limits, '203.0.113.7', { noJoin: true })
    const blocked = connect(room, limits, '203.0.113.7')
    expect(blocked.last().code).toBe('TOO_MANY_ATTEMPTS')
    expect(room.players.size).toBe(0)
  })

  it('别的地址不受影响', () => {
    const room = new Room()
    const limits: ConnectionLimits = {
      connects: new AttemptLimiter({ burst: 1, perSec: 0 }),
      joins: new AttemptLimiter({ burst: 10, perSec: 1 }),
    }
    connect(room, limits, '203.0.113.7', { noJoin: true })
    expect(connect(room, limits, '198.51.100.9').last().t).toBe('welcome')
  })

  it('这个码是「停下来等玩家操作」，不是自动重试', () => {
    // 自动重试正好是这道闸要挡的行为
    expect(errorRetry('TOO_MANY_ATTEMPTS')).toBe('stop')
  })
})

describe('同凭据的入场尝试闸', () => {
  it('入场容量为零时首次携带凭据的尝试也被拒绝', () => {
    const room = new Room()
    const limits: ConnectionLimits = {
      connects: new AttemptLimiter({ burst: 10, perSec: 1 }),
      joins: new AttemptLimiter({ burst: 0, perSec: 0 }),
    }

    const blocked = connect(room, limits, '203.0.113.7', { token: 'tok-甲' })

    expect(blocked.last()).toMatchObject({ t: 'error', code: 'TOO_MANY_ATTEMPTS' })
    expect(room.players.size).toBe(0)
  })

  it('同一份凭据反复来试，用光之后被拒', () => {
    const room = new Room()
    const limits: ConnectionLimits = {
      connects: new AttemptLimiter({ burst: 1000, perSec: 1 }),
      joins: new AttemptLimiter({ burst: 1, perSec: 0 }),
    }
    // 第一条是新角色（没有凭据可数，不走这道闸），它占着这个角色之后，
    // 后面每次带着凭据回来都会撞上 ALREADY_JOINED ——
    // 而这正是「停不下来的旧页面」在服务端留下的痕迹
    const first = connect(room, limits, '203.0.113.7')
    const token = (first.ws.last() as { token: string }).token
    expect(connect(room, limits, '203.0.113.7', { token }).last().code).toBe('ALREADY_JOINED')
    expect(connect(room, limits, '203.0.113.7', { token }).last().code).toBe('TOO_MANY_ATTEMPTS')
  })

  it('不带凭据的新角色不走这道闸 —— 它没有凭据可数', () => {
    const room = new Room()
    const limits: ConnectionLimits = {
      connects: new AttemptLimiter({ burst: 1000, perSec: 1 }),
      joins: new AttemptLimiter({ burst: 0, perSec: 0 }),
    }
    expect(connect(room, limits, '203.0.113.7').last().t).toBe('welcome')
  })

  it('换个凭据各算各的', () => {
    const room = new Room()
    const limits: ConnectionLimits = {
      connects: new AttemptLimiter({ burst: 1000, perSec: 1 }),
      joins: new AttemptLimiter({ burst: 1, perSec: 0 }),
    }
    connect(room, limits, '203.0.113.7', { token: 'tok-甲' })
    expect(connect(room, limits, '203.0.113.7', { token: 'tok-甲' }).last().code)
      .toBe('TOO_MANY_ATTEMPTS')
    // 另一个角色的重登不该被前一个拖累
    expect(connect(room, limits, '203.0.113.7', { token: 'tok-乙' }).last().t).toBe('welcome')
  })
})

describe('不给闸的时候', () => {
  it('attachConnection 照常工作 —— 单测里的 Room 不必都配一套限流', () => {
    const room = new Room()
    const ws = new FakeWebSocket()
    attachConnection(room, ws as any)
    join(ws)
    expect((ws.last() as { t: string }).t).toBe('welcome')
  })
})
