import { describe, it, expect, afterEach } from 'vitest'
import WebSocket from 'ws'
import { randomBytes } from 'node:crypto'
import { startServer, type ServerHandle, type StartOptions } from '../server/index'
import { MAX_CLIENT_MSG_BYTES, WS_MAX_PAYLOAD_BYTES } from '../shared/constants'
import type { ServerMsg } from '../shared/protocol'

/**
 * 真 WebSocket 的故障场景。**假 socket 验不了这些**：
 * 无 welcome、无首帧、无 pong 三种都要能释放资源，超大消息要在帧层被挡，
 * 慢连接不能把别人的快照堵住 —— 每一条都依赖 ws 与 TCP 自己的行为。
 *
 * 期限在这里统一缩短（`connection`），否则一条用例要等半分钟。
 */

let handle: ServerHandle | null = null
const sockets: WebSocket[] = []

afterEach(async () => {
  for (const s of sockets) s.terminate()
  sockets.length = 0
  if (handle) await handle.close()
  handle = null
})

const FAST: StartOptions = {
  connection: {
    joinDeadlineMs: 150,
    pingIntervalMs: 60_000, // 默认不 ping；要验失活的用例自己调小
    pongTimeoutMs: 60_000,
    closeGraceMs: 60,
    sweepMs: 30,
  },
}

async function start(opts: StartOptions = FAST): Promise<ServerHandle> {
  handle = await startServer(0, ':memory:', opts)
  return handle
}

function connect(port: number, headers?: Record<string, string>): Promise<WebSocket> {
  const ws = new WebSocket(`ws://127.0.0.1:${port}`, { headers })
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

function closed(ws: WebSocket, timeoutMs = 3000): Promise<number> {
  return new Promise((res, rej) => {
    const timer = setTimeout(() => rej(new Error('等待断开超时')), timeoutMs)
    ws.once('close', (code) => { clearTimeout(timer); res(code) })
  })
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/**
 * 让这条连接停止从 TCP 读。**ws 没有公开这个面**，但「半开连接」只有这一种
 * 造法：不读就解析不到 ping 帧，于是也不会回 pong，而对端什么都没发出去 ——
 * 笔记本合盖、手机走出信号区之后那条连接就是这个样子。
 */
function stopReading(ws: WebSocket): void {
  (ws as unknown as { _socket: { pause(): void } })._socket.pause()
}
const joinMsg = (nickname: string, token?: string) =>
  JSON.stringify({ t: 'join', nickname, cls: 'jianshi', ...(token ? { token } : {}) })

describe('无 welcome：连上来什么都不说', () => {
  it('到入场期限就被关掉，连接不再挂着', async () => {
    const h = await start()
    const ws = await connect(h.port)
    const err = await nextMsg(ws, 'error')
    if (err.t === 'error') expect(err.code).toBe('NOT_JOINED')
    await closed(ws)
    await sleep(120)
    // 一条开着 permessage-deflate 的连接约 300KB 滑动窗口，
    // 不回收的话一千条闲连接就是 300MB
    expect(h.room.players.size).toBe(0)
  })

  it('入场成功的连接不受这条期限影响', async () => {
    const h = await start()
    const ws = await connect(h.port)
    ws.send(joinMsg('赵子龙'))
    await nextMsg(ws, 'welcome')
    await sleep(400) // 远超入场期限
    expect(h.room.players.size).toBe(1)
    expect(ws.readyState).toBe(WebSocket.OPEN)
  })
})

describe('无 pong：半开连接', () => {
  it('不回 pong 的连接被清掉，它占着的角色也跟着释放', async () => {
    const h = await start({
      connection: {
        joinDeadlineMs: 5_000, pingIntervalMs: 30, pongTimeoutMs: 200,
        closeGraceMs: 60, sweepMs: 30,
      },
    })
    const ws = await connect(h.port)
    ws.send(joinMsg('赵子龙'))
    await nextMsg(ws, 'welcome')
    expect(h.room.players.size).toBe(1)

    // 停止从 TCP 读：ws 再也解析不到 ping 帧，于是也不会回 pong。
    // 这正是笔记本合盖、手机走出信号区之后那条连接的样子 ——
    // 对端没发 FIN，服务端这侧看不出任何异常
    stopReading(ws)
    await sleep(600)
    expect(h.room.players.size).toBe(0)
  })

  it('正常回 pong 的连接一直留着', async () => {
    const h = await start({
      connection: {
        joinDeadlineMs: 5_000, pingIntervalMs: 30, pongTimeoutMs: 200,
        closeGraceMs: 60, sweepMs: 30,
      },
    })
    const ws = await connect(h.port)
    ws.send(joinMsg('赵子龙'))
    await nextMsg(ws, 'welcome')
    await sleep(600) // 三倍于失活期限
    expect(h.room.players.size).toBe(1)
  })

  it('半开连接被清掉之后，同一个角色重登不再撞上 ALREADY_JOINED', async () => {
    // 这是失活期限的真正代价所在：清得太晚，玩家就被锁在自己的角色外面
    const h = await start({
      connection: {
        joinDeadlineMs: 5_000, pingIntervalMs: 30, pongTimeoutMs: 200,
        closeGraceMs: 60, sweepMs: 30,
      },
    })
    const a = await connect(h.port)
    a.send(joinMsg('赵子龙'))
    const welcome = await nextMsg(a, 'welcome')
    const token = welcome.t === 'welcome' ? welcome.token : ''
    stopReading(a)
    await sleep(600)

    const b = await connect(h.port)
    b.send(joinMsg('赵子龙', token))
    const again = await nextMsg(b, 'welcome')
    expect(again.t).toBe('welcome')
  })
})

describe('无首帧：入场之后立刻失联', () => {
  it('收到 welcome 之后就断网的连接同样被释放', async () => {
    const h = await start({
      connection: {
        joinDeadlineMs: 5_000, pingIntervalMs: 30, pongTimeoutMs: 200,
        closeGraceMs: 60, sweepMs: 30,
      },
    })
    const ws = await connect(h.port)
    ws.send(joinMsg('赵子龙'))
    await nextMsg(ws, 'welcome')
    // 在第一帧快照到达之前就不再读任何东西
    stopReading(ws)
    expect(h.room.players.size).toBe(1)
    await sleep(600)
    expect(h.room.players.size).toBe(0)
  })
})

describe('消息大小', () => {
  it('超过应用层上限的消息收到 BAD_MESSAGE 再断', async () => {
    const h = await start()
    const ws = await connect(h.port)
    ws.send(joinMsg('赵子龙'))
    await nextMsg(ws, 'welcome')
    ws.send(JSON.stringify({ t: 'chat', text: 'x'.repeat(MAX_CLIENT_MSG_BYTES) }))
    const err = await nextMsg(ws, 'error')
    if (err.t === 'error') expect(err.code).toBe('BAD_MESSAGE')
    await closed(ws)
  })

  it('超过帧层硬顶的消息由 ws 直接掐断（1009），服务器不为它拼出整条消息', async () => {
    const h = await start()
    const ws = await connect(h.port)
    ws.send(joinMsg('赵子龙'))
    await nextMsg(ws, 'welcome')
    ws.send(JSON.stringify({ t: 'chat', text: 'x'.repeat(WS_MAX_PAYLOAD_BYTES * 2) }))
    expect(await closed(ws)).toBe(1009)
    await sleep(100)
    expect(h.room.players.size).toBe(0)
  })

  it('正常大小的消息照常处理', async () => {
    const h = await start()
    const ws = await connect(h.port)
    ws.send(joinMsg('赵子龙'))
    await nextMsg(ws, 'welcome')
    ws.send(JSON.stringify({ t: 'chat', text: '在下赵子龙' }))
    const chat = await nextMsg(ws, 'chat')
    if (chat.t === 'chat') expect(chat.text).toBe('在下赵子龙')
  })
})

describe('慢连接', () => {
  it('缓冲持续超上限的连接被断开，同一时间别人照常收快照', async () => {
    /*
     * 积压是真的：客户端停止从 TCP 读，服务端往那条连接上写一大块，
     * `bufferedAmount`（ws 的定义 = socket 写缓冲 + 还没压完的队列）
     * 真的涨到上限之上，判定、关闭与影响面全走线上那条路。
     *
     * **为什么不靠快照自己堆**：回环上的内核缓冲极大，实测要 58 秒
     * 才开始积压（见 scripts/measure-connection.mjs 第 3 段），用例等不起。
     * 那个 64KB 的上限本身由那次实测定，见 shared/constants.ts。
     *
     * 被断的这一侧读不到 `SLOW_CONNECTION` 那句话 —— 它正是「读不动」才被断的；
     * 错误码那一条由 tests/net.slowConnection.test.ts 钉。
     */
    const h = await start({
      connection: {
        joinDeadlineMs: 5_000, pingIntervalMs: 60_000, pongTimeoutMs: 60_000,
        slowGraceMs: 60, closeGraceMs: 60, sweepMs: 30,
      },
    })
    const slow = await connect(h.port)
    slow.send(joinMsg('慢的'))
    const wSlow = await nextMsg(slow, 'welcome')
    const slowId = wSlow.t === 'welcome' ? wSlow.playerId : ''
    const fast = await connect(h.port)
    fast.send(joinMsg('快的'))
    await nextMsg(fast, 'welcome')

    let fastSnaps = 0
    fast.on('message', (d) => {
      if ((JSON.parse(d.toString()) as ServerMsg).t === 'snapshot') fastSnaps += 1
    })
    stopReading(slow)
    const ctx = h.room.clients.get(slowId)!
    // **必须是压不动的内容。** 重复字符那一版压完只剩几 KB，内核一口就吞下了，
    // 队列根本涨不起来 —— permessage-deflate 开着（见 server/index.ts）
    for (let i = 0; i < 8; i++) ctx.sendRaw(randomBytes(1_000_000).toString('base64'))

    // 从服务端这一侧看它有没有被放掉。**不能等客户端的 close 事件**：
    // 那条 socket 正 pause 着，暂停的可读流连 FIN 都不会往上抛
    const t0 = Date.now()
    for (let i = 0; i < 100 && h.room.players.has(slowId); i++) await sleep(30)
    expect(h.room.players.has(slowId)).toBe(false)
    expect(h.room.players.size).toBe(1)

    // 另一个人在整段时间里照常收快照 —— 慢连接不能变成所有人的慢。
    // 20Hz 下 500ms 该有 10 帧，留一半余量
    while (Date.now() - t0 < 500) await sleep(30)
    expect(fastSnaps).toBeGreaterThanOrEqual(8)
  })
})

describe('旧连接与新连接互不相干', () => {
  it('旧连接关闭不影响刚建好的新连接', async () => {
    const h = await start()
    const a = await connect(h.port)
    a.send(joinMsg('甲'))
    const wa = await nextMsg(a, 'welcome')
    const token = wa.t === 'welcome' ? wa.token : ''

    a.terminate()
    await sleep(100)
    const b = await connect(h.port)
    b.send(joinMsg('甲', token))
    await nextMsg(b, 'welcome')
    await nextMsg(b, 'snapshot')

    // 旧连接迟到的 close 回调不该把新连接的玩家一起带走
    await sleep(200)
    expect(h.room.players.size).toBe(1)
    expect(b.readyState).toBe(WebSocket.OPEN)
  })
})

describe('伪造的来源地址头', () => {
  it('默认不信任何代理，换一个 X-Forwarded-For 换不来一份新的建连配额', async () => {
    const h = await start({
      ...FAST,
      connectLimit: { burst: 2, perSec: 0 },
    })
    await connect(h.port, { 'X-Forwarded-For': '1.1.1.1', 'X-Real-IP': '1.1.1.1' })
    await connect(h.port, { 'X-Forwarded-For': '2.2.2.2', 'X-Real-IP': '2.2.2.2' })
    // 前两条已经把 127.0.0.1 这个桶用光了；第三条换个假地址仍然是同一个桶
    const third = await connect(h.port, { 'X-Forwarded-For': '3.3.3.3', 'X-Real-IP': '3.3.3.3' })
    const err = await nextMsg(third, 'error')
    if (err.t === 'error') expect(err.code).toBe('TOO_MANY_ATTEMPTS')
    await closed(third)
  })

  it('配上代理之后，同一条链路上的不同来源各算各的', async () => {
    const h = await start({
      ...FAST,
      trustedProxies: '127.0.0.1',
      connectLimit: { burst: 1, perSec: 0 },
    })
    const a = await connect(h.port, { 'X-Real-IP': '203.0.113.1' })
    a.send(joinMsg('甲'))
    await nextMsg(a, 'welcome')
    // 另一个真实来源仍有自己的配额
    const b = await connect(h.port, { 'X-Real-IP': '203.0.113.2' })
    b.send(joinMsg('乙'))
    await nextMsg(b, 'welcome')
    // 同一个来源再来一条才该被拦
    const c = await connect(h.port, { 'X-Real-IP': '203.0.113.1' })
    const err = await nextMsg(c, 'error')
    if (err.t === 'error') expect(err.code).toBe('TOO_MANY_ATTEMPTS')
  })
})
