/**
 * W1-T1 第 5 轮：连接、协议与类型的场景回归审计。
 *
 * **审计/测试强化，未修复产品代码。** 这一轮不改任何产品实现，只把三轮审计里
 * 确认过、但现有用例没有钉住的行为固化成回归：
 *   1. 每一种 ClientMsg 的「合法样例收下、关键字段非法拒掉」边界矩阵；
 *   2. clientAddress 对 X-Forwarded-For 空段 / IPv4-mapped / 空 X-Real-IP 的处理；
 *   3. ConnectionWatch 对没登记过的 socket 的调用是 no-op；
 *   4. net.ts 的输入配额与命令配额在真实消息流上的表现。
 *
 * 首次运行即绿；它的价值在于之后任何一轮改动这些边界时都会立刻炸出来。
 */
import { describe, it, expect } from 'vitest'
import { parseClientMsg } from '../shared/protocol'
import { clientAddress, parseTrustedProxies } from '../server/infrastructure/clientAddress'
import { ConnectionWatch, type WatchedSocket } from '../server/infrastructure/connectionWatch'
import { Room } from '../server/room'
import { attachConnection } from '../server/net'
import { FakeWebSocket, join, sendMsg } from './net.testkit'

/* eslint-disable @typescript-eslint/no-explicit-any */

describe('协议：每种消息的合法/非法边界', () => {
  const valid: Array<[string, unknown]> = [
    ['join', { t: 'join', nickname: '甲', cls: 'jianshi' }],
    ['input', { t: 'input', inputs: [{ seq: 0, cmd: null }] }],
    ['chat', { t: 'chat', text: '你好' }],
    ['pickup', { t: 'pickup', dropId: 'd1' }],
    ['useItem', { t: 'useItem', slot: 0 }],
    ['shopBuy', { t: 'shopBuy', itemId: 'jinchuangyao', count: 1 }],
    ['shopSell', { t: 'shopSell', slot: 0, count: 99 }],
    ['equip', { t: 'equip', slot: 0 }],
    ['unequip', { t: 'unequip', part: 'weapon' }],
    ['bountyTake', { t: 'bountyTake', id: 'zhuyeqing' }],
    ['bountyClaim', { t: 'bountyClaim' }],
    ['travel', { t: 'travel', to: 'cun' }],
    ['gather', { t: 'gather', id: 'zhusun1' }],
    ['craft', { t: 'craft', out: 'chitiezhongjian' }],
    ['partyInvite', { t: 'partyInvite', id: 'p2' }],
    ['partyAccept', { t: 'partyAccept' }],
    ['partyLeave', { t: 'partyLeave' }],
    ['duelRequest', { t: 'duelRequest', id: 'p2' }],
    ['duelAccept', { t: 'duelAccept' }],
    ['duelLeave', { t: 'duelLeave' }],
  ]

  const invalid: Array<[string, unknown]> = [
    ['join', { t: 'join', nickname: '', cls: 'jianshi' }],
    ['join', { t: 'join', nickname: '甲', cls: 'tianweihuanling' }],
    ['input', { t: 'input', inputs: [{ seq: -1, cmd: null }] }],
    ['chat', { t: 'chat', text: '   ' }],
    ['pickup', { t: 'pickup', dropId: '' }],
    ['useItem', { t: 'useItem', slot: 8 }],
    ['shopBuy', { t: 'shopBuy', itemId: 'jinchuangyao', count: 0 }],
    ['shopBuy', { t: 'shopBuy', itemId: 'jinchuangyao', count: 100 }],
    ['shopBuy', { t: 'shopBuy', itemId: '__proto__', count: 1 }],
    ['shopSell', { t: 'shopSell', slot: -1, count: 1 }],
    ['equip', { t: 'equip', slot: 1.5 }],
    ['unequip', { t: 'unequip', part: 'head' }],
    ['bountyTake', { t: 'bountyTake', id: 'nope' }],
    ['travel', { t: 'travel', to: 'nope' }],
    ['gather', { t: 'gather', id: 'nope' }],
    ['craft', { t: 'craft', out: 'nope' }],
    ['partyInvite', { t: 'partyInvite', id: '' }],
    ['duelRequest', { t: 'duelRequest', id: 'x'.repeat(65) }],
  ]

  it.each(valid)('%s 的合法样例收下', (_name, msg) => {
    expect(parseClientMsg(JSON.stringify(msg))).not.toBeNull()
  })

  it.each(invalid)('%s 的关键字段非法一律拒', (_name, msg) => {
    expect(parseClientMsg(JSON.stringify(msg))).toBeNull()
  })

  it('join 的 ver 只认正整数，其余一律当没带（= 版本 1）', () => {
    for (const ver of [0, -1, 1.5, '2', null, NaN]) {
      const m = parseClientMsg(JSON.stringify({ t: 'join', nickname: '甲', cls: 'jianshi', ver }))
      expect(m, JSON.stringify(ver)).toEqual({ t: 'join', nickname: '甲', cls: 'jianshi' })
    }
    const ok = parseClientMsg(JSON.stringify({ t: 'join', nickname: '甲', cls: 'jianshi', ver: 2 }))
    expect(ok).toMatchObject({ t: 'join', ver: 2 })
  })

  it('input 条数上界 60：60 收下，61 拒', () => {
    const make = (n: number) => JSON.stringify({
      t: 'input', inputs: Array.from({ length: n }, (_, i) => ({ seq: i, cmd: null })),
    })
    expect(parseClientMsg(make(60))).not.toBeNull()
    expect(parseClientMsg(make(61))).toBeNull()
  })
})

describe('clientAddress：可信代理之下的头处理', () => {
  const trusted = parseTrustedProxies('172.18.0.4')

  it('X-Forwarded-For 的空段被过滤，取最后一个非空段', () => {
    expect(clientAddress({
      socketAddress: '172.18.0.4',
      headers: { 'x-forwarded-for': ' , 1.2.3.4' },
      trustedProxies: trusted,
    })).toBe('1.2.3.4')
  })

  it('X-Forwarded-For 最后一段是 IPv4-mapped 时一并规整', () => {
    expect(clientAddress({
      socketAddress: '172.18.0.4',
      headers: { 'x-forwarded-for': '1.1.1.1, ::ffff:127.0.0.1' },
      trustedProxies: trusted,
    })).toBe('127.0.0.1')
  })

  it('X-Real-IP 是空串时退回 X-Forwarded-For，而不是把空串当地址', () => {
    expect(clientAddress({
      socketAddress: '172.18.0.4',
      headers: { 'x-real-ip': '', 'x-forwarded-for': '1.1.1.1, 2.2.2.2' },
      trustedProxies: trusted,
    })).toBe('2.2.2.2')
  })

  it('X-Real-IP 的 IPv4-mapped 大小写两种写法都规整', () => {
    for (const raw of ['::ffff:127.0.0.1', '::FFFF:127.0.0.1']) {
      expect(clientAddress({
        socketAddress: '172.18.0.4', headers: { 'x-real-ip': raw }, trustedProxies: trusted,
      })).toBe('127.0.0.1')
    }
  })
})

describe('ConnectionWatch：没登记过的 socket', () => {
  const watch = new ConnectionWatch({ now: () => 1_000 })
  const ws: WatchedSocket = {
    readyState: 1, bufferedAmount: 0,
    ping: () => {}, close: () => {}, terminate: () => {},
  }

  it('markAlive / markJoined / drop 都是 no-op，不抛也不进表', () => {
    watch.markAlive(ws)
    watch.markJoined(ws)
    watch.drop(ws)
    expect(watch.size).toBe(0)
  })
})

describe('net.ts：输入配额与命令配额在真实消息流上', () => {
  function connected(): { room: Room; ws: FakeWebSocket; id: string } {
    const room = new Room()
    const ws = new FakeWebSocket()
    attachConnection(room, ws as any)
    join(ws)
    const id = (ws.last() as { playerId: string }).playerId
    return { room, ws, id }
  }

  it('输入配额只放行 allowed 条，超出的丢掉且配额相应减少', () => {
    const { room, ws, id } = connected()
    const c = room.clients.get(id)!
    c.inputBudget = 2
    c.cmdBudget = 20

    sendMsg(ws, {
      t: 'input',
      inputs: [0, 1, 2, 3].map((seq) => ({ seq, cmd: null })),
    })

    expect(c.inputQueue.map((i) => i.seq)).toEqual([0, 1])
    expect(c.lastSeqAccepted).toBe(1)
    expect(c.inputBudget).toBe(0)
  })

  it('命令配额不够时只把 cmd 抹成 null，子步一条不丢', () => {
    const { room, ws, id } = connected()
    const c = room.clients.get(id)!
    c.inputBudget = 10
    c.cmdBudget = 1

    sendMsg(ws, {
      t: 'input',
      inputs: [10, 11, 12].map((seq) => ({ seq, cmd: { type: 'cast', slot: 0 } })),
    })

    // seq 与子步 1:1 是和解的前提，宁可抹命令也不能丢子步
    expect(c.inputQueue.map((i) => i.seq)).toEqual([10, 11, 12])
    expect(c.inputQueue.map((i) => i.cmd)).toEqual([
      { type: 'cast', slot: 0 }, null, null,
    ])
    expect(c.cmdBudget).toBe(0)
  })

  it('同一批里的重复 seq 只生效一次', () => {
    const { room, ws, id } = connected()
    const c = room.clients.get(id)!
    c.inputBudget = 20
    c.cmdBudget = 20

    sendMsg(ws, { t: 'input', inputs: [{ seq: 5, cmd: null }, { seq: 5, cmd: null }] })

    expect(c.inputQueue).toHaveLength(1)
    expect(c.lastSeqAccepted).toBe(5)
  })
})
