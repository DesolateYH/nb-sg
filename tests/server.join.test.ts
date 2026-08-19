import { describe, it, expect, afterEach } from 'vitest'
import WebSocket from 'ws'
import { startServer, type ServerHandle } from '../server/index'
import { newPlayer } from '../server/room'
import type { ServerMsg } from '../shared/protocol'
import { ROOM_CAPACITY } from '../shared/constants'

let handle: ServerHandle | null = null
const sockets: WebSocket[] = []

afterEach(async () => {
  for (const s of sockets) s.close()
  sockets.length = 0
  if (handle) await handle.close()
  handle = null
})

function connect(port: number): Promise<WebSocket> {
  const ws = new WebSocket(`ws://127.0.0.1:${port}`)
  sockets.push(ws)
  return new Promise((res, rej) => {
    ws.once('open', () => res(ws))
    ws.once('error', rej)
  })
}

function nextMsg(ws: WebSocket, t: ServerMsg['t'], timeoutMs = 3000): Promise<ServerMsg> {
  return new Promise((res, rej) => {
    const timer = setTimeout(() => {
      ws.off('message', onMsg)
      rej(new Error(`等待 ${t} 超时`))
    }, timeoutMs)
    function onMsg(data: WebSocket.RawData) {
      const msg = JSON.parse(data.toString()) as ServerMsg
      if (msg.t !== t) return
      clearTimeout(timer)
      ws.off('message', onMsg)
      res(msg)
    }
    ws.on('message', onMsg)
  })
}

function waitFor(ws: WebSocket, pred: (m: ServerMsg) => boolean, timeoutMs = 5000): Promise<ServerMsg> {
  return new Promise((res, rej) => {
    const timer = setTimeout(() => {
      ws.off('message', onMsg)
      rej(new Error('等待条件超时'))
    }, timeoutMs)
    function onMsg(data: WebSocket.RawData) {
      const msg = JSON.parse(data.toString()) as ServerMsg
      if (!pred(msg)) return
      clearTimeout(timer)
      ws.off('message', onMsg)
      res(msg)
    }
    ws.on('message', onMsg)
  })
}

function joinMsg(nickname: string, cls = 'jianshi') {
  return JSON.stringify({ t: 'join', nickname, cls })
}

function inputBatch(startSeq: number, n: number, over: Record<string, boolean> = {}) {
  const inputs = []
  for (let i = 0; i < n; i++) {
    inputs.push({
      seq: startSeq + i,
      left: false, right: false, jump: false, attack: false, skill: false,
      ...over,
    })
  }
  return JSON.stringify({ t: 'input', inputs })
}

describe('服务器握手', () => {
  it('合法 join 返回 welcome 并带回 token', async () => {
    handle = await startServer(0, ':memory:')
    const ws = await connect(handle.port)
    ws.send(joinMsg('赵子龙'))
    const msg = await nextMsg(ws, 'welcome')
    expect(msg.t).toBe('welcome')
    if (msg.t === 'welcome') {
      expect(msg.mapId).toBe('bajun_east')
      expect(msg.tickRate).toBe(20)
      expect(msg.token.length).toBeGreaterThan(0)
    }
    expect(handle.room.players.size).toBe(1)
  })

  it('非法昵称被拒绝并断连', async () => {
    handle = await startServer(0, ':memory:')
    const ws = await connect(handle.port)
    ws.send(JSON.stringify({ t: 'join', nickname: '<script>', cls: 'jianshi' }))
    const msg = await nextMsg(ws, 'error')
    if (msg.t === 'error') expect(msg.code).toBe('BAD_MESSAGE')
    expect(handle.room.players.size).toBe(0)
  })

  it('房间满员时拒绝新连接', async () => {
    handle = await startServer(0, ':memory:')
    for (let i = 0; i < ROOM_CAPACITY; i++) {
      const p = newPlayer(`bot${i}`, `机器人${i}`, 'jianshi', handle.room.map)
      handle.room.addPlayer(p, {
        id: p.id, token: `t${i}`, send: () => {},
        inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
        lastInputApplied: null, missedSubsteps: 0, inputBudget: 0, chatCooldown: 0,
      })
    }
    const ws = await connect(handle.port)
    ws.send(joinMsg('迟到者'))
    const msg = await nextMsg(ws, 'error')
    if (msg.t === 'error') expect(msg.code).toBe('ROOM_FULL')
  })

  it('未先 join 就发 input 会被断连', async () => {
    handle = await startServer(0, ':memory:')
    const ws = await connect(handle.port)
    const closed = new Promise<void>((res) => ws.once('close', () => res()))
    ws.send(inputBatch(0, 3))
    await closed
    expect(handle.room.players.size).toBe(0)
  })
})

describe('权威循环', () => {
  it('应用输入后玩家向右移动，ackSeq 推进', async () => {
    handle = await startServer(0, ':memory:')
    const ws = await connect(handle.port)
    ws.send(joinMsg('赵子龙'))
    const welcome = await nextMsg(ws, 'welcome')
    const myId = welcome.t === 'welcome' ? welcome.playerId : ''

    const first = await nextMsg(ws, 'snapshot')
    const x0 = first.t === 'snapshot' ? first.players.find((p) => p.id === myId)!.x : 0

    ws.send(inputBatch(0, 60, { right: true }))
    const done = await waitFor(ws, (m) => m.t === 'snapshot' && m.ackSeq >= 59)
    expect(done.t).toBe('snapshot')
    if (done.t === 'snapshot') {
      const me = done.players.find((p) => p.id === myId)!
      expect(me.x).toBeGreaterThan(x0 + 150)
      expect(me.nickname).toBe('赵子龙')
      expect(me.maxHp).toBe(120)
      expect(done.self.expNext).toBe(100)
    }
  })

  it('重复 seq 被去重，不会二次生效', async () => {
    handle = await startServer(0, ':memory:')
    const ws = await connect(handle.port)
    ws.send(joinMsg('甲'))
    await nextMsg(ws, 'welcome')

    ws.send(inputBatch(0, 30, { right: true }))
    ws.send(inputBatch(0, 30, { right: true }))
    await waitFor(ws, (m) => m.t === 'snapshot' && m.ackSeq >= 29)

    const client = [...handle.room.clients.values()][0]
    expect(client.lastSeqAccepted).toBe(29)
  })

  it('两个玩家能在彼此的快照里看到对方', async () => {
    handle = await startServer(0, ':memory:')
    const a = await connect(handle.port)
    a.send(joinMsg('甲'))
    await nextMsg(a, 'welcome')
    const b = await connect(handle.port)
    b.send(joinMsg('乙', 'haojie'))
    await nextMsg(b, 'welcome')

    const snap = await waitFor(a, (m) => m.t === 'snapshot' && m.players.length === 2)
    if (snap.t === 'snapshot') {
      const names = snap.players.map((p) => p.nickname).sort()
      expect(names).toEqual(['乙', '甲'])
      expect(snap.players.find((p) => p.nickname === '乙')!.maxHp).toBe(160)
    }
  })

  it('断开连接后玩家从房间移除', async () => {
    handle = await startServer(0, ':memory:')
    const ws = await connect(handle.port)
    ws.send(joinMsg('甲'))
    await nextMsg(ws, 'welcome')
    expect(handle.room.players.size).toBe(1)
    ws.close()
    await new Promise((r) => setTimeout(r, 200))
    expect(handle.room.players.size).toBe(0)
  })
})
