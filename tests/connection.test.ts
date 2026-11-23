import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
  Connection, type ConnState, type SocketLike,
} from '../client/net/Connection'
import { IDLE_CHECK_MS, IDLE_LATE_MS, MSG_IDLE_MS, idleCheck } from '../client/net/idleWatch'
import { RECONNECT_DELAYS_MS } from '../shared/constants'
import { PROTOCOL_VERSION } from '../shared/protocol'
import type { ServerMsg } from '../shared/protocol'
import { maskView } from '../client/ui/connMask'

/**
 * 连接状态机。**整个文件用假时钟和假 socket**：这里要验的全是「几秒之后、
 * 第几次、旧的那一条」，拿真 WebSocket 与真定时器测的话，退避序列
 * （1+2+4+8+16 秒）一条用例就要跑 31 秒，而且成不成还看机器当时忙不忙。
 *
 * 断言逐条对着方案第 4 节第 2 轮那张状态表与「设计」前三条。
 */

class FakeSocket implements SocketLike {
  readyState = 0
  closed = 0
  readonly sent: string[] = []
  private ls: Record<string, ((ev: unknown) => void)[]> = {}

  addEventListener(type: string, cb: (ev: unknown) => void): void {
    ;(this.ls[type] ??= []).push(cb)
  }

  send(data: string): void {
    this.sent.push(data)
  }

  close(): void {
    this.closed++
    this.readyState = 3
  }

  // ---- 测试侧：模拟来自服务器那一头的动静 ----
  fireOpen(): void {
    this.readyState = 1
    this.fire('open', {})
  }

  fireMessage(msg: unknown): void {
    this.fire('message', { data: JSON.stringify(msg) })
  }

  /** 1006 = 连接异常中断，浏览器在断网时给的就是它 */
  fireClose(code = 1006): void {
    this.readyState = 3
    this.fire('close', { code })
  }

  parsed(i: number): Record<string, unknown> {
    return JSON.parse(this.sent[i]) as Record<string, unknown>
  }

  private fire(type: string, ev: unknown): void {
    for (const cb of [...(this.ls[type] ?? [])]) cb(ev)
  }
}

class Clock {
  now = 1_000_000
  private timers = new Map<number, { at: number; fn: () => void }>()
  private nextId = 1

  setTimer = (fn: () => void, ms: number): number => {
    const id = this.nextId++
    this.timers.set(id, { at: this.now + ms, fn })
    return id
  }

  clearTimer = (id: number): void => {
    this.timers.delete(id)
  }

  get pending(): number {
    return this.timers.size
  }

  /**
   * 模拟整页被冻住：时间照走，**定时器一个都没跑**，解冻时才一起补上，
   * 而且拿到的是当前（已经迟了一大截的）时刻。浏览器对后台标签页做的就是这件事。
   */
  freeze(ms: number): void {
    this.now += ms
    for (;;) {
      const due = [...this.timers.entries()]
        .filter(([, t]) => t.at <= this.now)
        .sort((a, b) => a[1].at - b[1].at)[0]
      if (!due) break
      this.timers.delete(due[0])
      due[1].fn()
    }
  }

  /** 走到 now+ms，路上到期的定时器按时刻先后依次触发 */
  advance(ms: number): void {
    const end = this.now + ms
    for (;;) {
      const due = [...this.timers.entries()]
        .filter(([, t]) => t.at <= end)
        .sort((a, b) => a[1].at - b[1].at)[0]
      if (!due) break
      this.timers.delete(due[0])
      this.now = due[1].at
      due[1].fn()
    }
    this.now = end
  }
}

function welcomeMsg(playerId = 'p1'): unknown {
  return { t: 'welcome', playerId, token: 'tok-1', mapId: 'bajun', tickRate: 20, ver: PROTOCOL_VERSION }
}

function snapshotMsg(ids: string[]): unknown {
  return {
    t: 'snapshot', tick: 1, ackSeq: -1, self: { skillCds: [] },
    players: ids.map((id) => ({ id })), mobs: [], drops: [],
    projectiles: [], fields: [], gathered: [],
  }
}

interface Harness {
  conn: Connection
  clock: Clock
  sockets: FakeSocket[]
  states: ConnState[]
  seen: {
    welcome: number; snapshots: number; chats: number; events: number; errors: string[]
    lastSnapshot: Extract<ServerMsg, { t: 'snapshot' }> | null
    lastEvents: Extract<ServerMsg, { t: 'events' }> | null
  }
  last(): ConnState
  live(): FakeSocket
}

function harness(): Harness {
  const clock = new Clock()
  const sockets: FakeSocket[] = []
  const states: ConnState[] = []
  const seen = {
    welcome: 0, snapshots: 0, chats: 0, events: 0, errors: [] as string[],
    lastSnapshot: null as Extract<ServerMsg, { t: 'snapshot' }> | null,
    lastEvents: null as Extract<ServerMsg, { t: 'events' }> | null,
  }
  const conn = new Connection(
    'ws://test',
    {
      onWelcome: () => { seen.welcome++ },
      onSnapshot: (m) => { seen.snapshots++; seen.lastSnapshot = m },
      onChat: () => { seen.chats++ },
      onEvents: (m) => { seen.events++; seen.lastEvents = m },
      onError: (m) => { seen.errors.push(m.code) },
      onState: (s) => { states.push(s) },
    },
    {
      now: () => clock.now,
      setTimer: clock.setTimer,
      clearTimer: clock.clearTimer,
      open: () => {
        const s = new FakeSocket()
        sockets.push(s)
        return s
      },
    },
  )
  return {
    conn, clock, sockets, states, seen,
    last: () => states[states.length - 1],
    live: () => sockets[sockets.length - 1],
  }
}

/** 一路走到在线 */
function goOnline(h: Harness): void {
  h.conn.open({ nickname: '甲', cls: 'jianshi' })
  h.live().fireOpen()
  h.live().fireMessage(welcomeMsg())
  h.live().fireMessage(snapshotMsg(['p1']))
}

/** 断开并等到退避时间过去，落在下一条 socket 的「连接中」上 */
function dropAndWait(h: Harness): void {
  const before = h.conn.state.attempt
  h.live().fireClose()
  h.clock.advance(RECONNECT_DELAYS_MS[before] + 1)
}

beforeEach(() => {
  // Connection 会去 localStorage 找凭据；node 环境里没有这个全局
  delete (globalThis as { localStorage?: Storage }).localStorage
})

describe('连接中 → WebSocket 打开', () => {
  it('发 join 并带上协议版本，进入等待 welcome', () => {
    const h = harness()
    h.conn.open({ nickname: '赵子龙', cls: 'youxia' })
    expect(h.last().phase).toBe('dial')
    h.live().fireOpen()
    expect(h.live().parsed(0)).toEqual({
      t: 'join', nickname: '赵子龙', cls: 'youxia', ver: PROTOCOL_VERSION,
    })
    expect(h.last().phase).toBe('welcome')
  })

  it('入场时带着的 token 会跟着 join 一起发出去', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi', token: 'tok-0' })
    h.live().fireOpen()
    expect(h.live().parsed(0).token).toBe('tok-0')
  })

  it('浏览器禁止访问 localStorage 时仍用入场凭据发送 join', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi', token: 'tok-fallback' })
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get: () => { throw new Error('storage access denied') },
    })

    expect(() => h.live().fireOpen()).not.toThrow()
    expect(h.live().parsed(0).token).toBe('tok-fallback')
    expect(h.last().phase).toBe('welcome')
  })

  it('读取存储失败且没有入场凭据时仍可作为新角色入场', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: { getItem: () => { throw new Error('storage read failed') } },
    })

    expect(() => h.live().fireOpen()).not.toThrow()
    expect(h.live().parsed(0).token).toBeUndefined()
    expect(h.last().phase).toBe('welcome')
  })

  it('**打开 socket 不清零重试次数** —— 否则握手成功入场失败会永远重试下去', () => {
    const h = harness()
    goOnline(h)
    dropAndWait(h)
    expect(h.conn.state.attempt).toBe(1)
    h.live().fireOpen()
    expect(h.conn.state.attempt).toBe(1)
  })
})

describe('等待 welcome → 收到合法 welcome', () => {
  it('转入等待首帧，并把 welcome 交给场景清旧状态', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.live().fireOpen()
    h.live().fireMessage(welcomeMsg())
    expect(h.last().phase).toBe('first')
    expect(h.seen.welcome).toBe(1)
  })

  it('形状不对的 welcome 当没收到 —— 没有 playerId 就永远判不出首帧', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.live().fireOpen()
    h.live().fireMessage({ t: 'welcome', playerId: '', token: 'tok', ver: 2 })
    h.live().fireMessage({ t: 'welcome', playerId: 'p1', ver: 2 })
    expect(h.last().phase).toBe('welcome')
    expect(h.seen.welcome).toBe(0)
  })
})

describe('当前会话的凭据不依赖本机持久化', () => {
  it.each(['missing', 'read-denied', 'access-denied'] as const)(
    '首次无 token 入场后，存储 %s 仍用 welcome 凭据重连', (storageMode) => {
      if (storageMode === 'read-denied') {
        Object.defineProperty(globalThis, 'localStorage', {
          configurable: true,
          value: { getItem: () => { throw new Error('storage read failed') } },
        })
      } else if (storageMode === 'access-denied') {
        Object.defineProperty(globalThis, 'localStorage', {
          configurable: true,
          get: () => { throw new Error('storage access denied') },
        })
      }
      const h = harness()
      goOnline(h)
      expect(h.live().parsed(0).token).toBeUndefined()
      dropAndWait(h)
      h.live().fireOpen()
      expect(h.live().parsed(0).token).toBe('tok-1')
    },
  )

  it('持久化仍为旧值时，重连优先当前会话确认过的 welcome 凭据', () => {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true, value: { getItem: () => 'stale-token' },
    })
    const h = harness()
    goOnline(h)
    expect(h.live().parsed(0).token).toBe('stale-token')
    dropAndWait(h)
    h.live().fireOpen()
    expect(h.live().parsed(0).token).toBe('tok-1')
  })

  it('显式 open 新角色时不继承上一会话的 welcome 凭据', () => {
    const h = harness()
    goOnline(h)
    h.conn.open({ nickname: '乙', cls: 'youxia' })
    h.live().fireOpen()
    expect(h.live().parsed(0)).toMatchObject({ nickname: '乙', cls: 'youxia' })
    expect(h.live().parsed(0).token).toBeUndefined()
  })

  it('旧代次迟到的 welcome 不能覆盖新角色的会话凭据', () => {
    const h = harness()
    goOnline(h)
    const old = h.live()
    h.conn.open({ nickname: '乙', cls: 'youxia' })
    h.live().fireOpen()
    h.live().fireMessage({ t: 'welcome', playerId: 'p2', token: 'tok-2' })
    h.live().fireMessage(snapshotMsg(['p2']))
    old.fireMessage(welcomeMsg())
    dropAndWait(h)
    h.live().fireOpen()
    expect(h.live().parsed(0).token).toBe('tok-2')
  })
})

describe('等待首帧 → 收到当前角色的快照', () => {
  it('进入在线并重置失败次数', () => {
    const h = harness()
    goOnline(h)
    dropAndWait(h)
    expect(h.conn.state.attempt).toBe(1)
    h.live().fireOpen()
    h.live().fireMessage(welcomeMsg('p2'))
    expect(h.conn.state.attempt).toBe(1)
    h.live().fireMessage(snapshotMsg(['p2']))
    expect(h.last().phase).toBe('online')
    expect(h.conn.online).toBe(true)
    // **只有首帧才清零**，前面三个迁移一个都不清
    expect(h.conn.state.attempt).toBe(0)
  })

  it('快照里没有自己就还不算在线 —— 服务端可能还没把我放进世界', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.live().fireOpen()
    h.live().fireMessage(welcomeMsg('p1'))
    h.live().fireMessage(snapshotMsg(['别人']))
    expect(h.last().phase).toBe('first')
    expect(h.conn.online).toBe(false)
  })

  it('首帧之前的聊天与事件不往上交 —— 那时候本地还没有自己的位置', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.live().fireOpen()
    h.live().fireMessage(welcomeMsg('p1'))
    h.live().fireMessage({ t: 'chat', playerId: 'p1', nickname: '甲', text: '在' })
    h.live().fireMessage({ t: 'events', evs: [] })
    expect(h.seen.chats).toBe(0)
    expect(h.seen.events).toBe(0)
    h.live().fireMessage(snapshotMsg(['p1']))
    h.live().fireMessage({ t: 'chat', playerId: 'p1', nickname: '甲', text: '在' })
    expect(h.seen.chats).toBe(1)
  })
})

describe('断开 → 按退避序列有限重试', () => {
  it('退避间隔逐条对上 RECONNECT_DELAYS_MS', () => {
    const h = harness()
    goOnline(h)
    for (let i = 0; i < RECONNECT_DELAYS_MS.length; i++) {
      const dialed = h.sockets.length
      h.live().fireClose()
      expect(h.last().phase).toBe('retry')
      expect(h.last().attempt).toBe(i + 1)
      // 差一毫秒都还不该动手
      h.clock.advance(RECONNECT_DELAYS_MS[i] - 1)
      expect(h.sockets.length).toBe(dialed)
      h.clock.advance(2)
      expect(h.sockets.length).toBe(dialed + 1)
      h.live().fireOpen()
    }
  })

  it('次数耗尽就终止，并给出手动入口', () => {
    const h = harness()
    goOnline(h)
    for (const d of RECONNECT_DELAYS_MS) {
      h.live().fireClose()
      h.clock.advance(d + 1)
      h.live().fireOpen()
    }
    h.live().fireClose()
    expect(h.last().phase).toBe('stopped')
    expect(h.clock.pending).toBe(0)
    // 手动重试重开一轮，次数从头算
    h.conn.retry()
    expect(h.last().phase).toBe('dial')
    expect(h.conn.state.attempt).toBe(0)
  })

  it('**手动重试后到首帧之间遮罩一直盖着** —— attempt 清零不代表这是首次入场', () => {
    const h = harness()
    goOnline(h)
    for (const d of RECONNECT_DELAYS_MS) {
      h.live().fireClose()
      h.clock.advance(d + 1)
      h.live().fireOpen()
    }
    h.live().fireClose()
    expect(h.last().phase).toBe('stopped')

    const mark = h.states.length
    h.conn.retry()
    expect(h.last().phase).toBe('dial')
    h.live().fireOpen()
    h.live().fireMessage(welcomeMsg('p2'))
    expect(h.last().phase).toBe('first')

    const during = h.states.slice(mark)
    expect(during.length).toBeGreaterThan(0)
    for (const s of during) expect(maskView(s).show).toBe(true)
  })

  it('**连续「握手成功但入场失败」最终会停下来**', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    // 每一轮都连得上、join 也发得出去，就是等不到 welcome（服务端在握手后断开）
    for (let i = 0; i < 40; i++) {
      if (h.last().phase === 'stopped') break
      if (h.last().phase === 'dial') {
        h.live().fireOpen()
        expect(h.last().phase).toBe('welcome')
        h.live().fireClose()
      }
      h.clock.advance(RECONNECT_DELAYS_MS[RECONNECT_DELAYS_MS.length - 1] + 1)
    }
    expect(h.last().phase).toBe('stopped')
    expect(h.sockets.length).toBe(RECONNECT_DELAYS_MS.length + 1)
  })

  it('服务器主动关闭（4001）仍然重试，并把原因写进状态', () => {
    const h = harness()
    goOnline(h)
    h.live().fireClose(4001)
    expect(h.last().phase).toBe('retry')
    expect(h.last().message).toContain('服务器正在重启')
  })
})

describe('错误码决定停还是继续', () => {
  for (const code of ['ALREADY_JOINED', 'BAD_MESSAGE', 'NOT_JOINED', 'VERSION_MISMATCH']) {
    it(`${code} 立刻终止自动重试，并显示原因与手动入口`, () => {
      const h = harness()
      h.conn.open({ nickname: '甲', cls: 'jianshi' })
      h.live().fireOpen()
      h.live().fireMessage({ t: 'error', code, message: '不行' })
      expect(h.last().phase).toBe('stopped')
      expect(h.last().code).toBe(code)
      expect(h.last().message).toBe('不行')
      expect(h.seen.errors).toEqual([code])
      // 一个定时器都不该留着，服务端随后的 close 也不该再排一次重连
      expect(h.clock.pending).toBe(0)
      h.live().fireClose()
      h.clock.advance(60_000)
      expect(h.sockets.length).toBe(1)
      // 手动入口仍然管用
      h.conn.retry()
      expect(h.sockets.length).toBe(2)
    })
  }

  for (const code of ['ROOM_FULL', 'INTERNAL_ERROR', 'SLOW_CONNECTION']) {
    it(`${code} 继续有限重试`, () => {
      const h = harness()
      h.conn.open({ nickname: '甲', cls: 'jianshi' })
      h.live().fireOpen()
      h.live().fireMessage({ t: 'error', code, message: '等会儿再来' })
      expect(h.last().phase).toBe('retry')
      expect(h.last().attempt).toBe(1)
      expect(h.last().message).toBe('等会儿再来')
      h.clock.advance(RECONNECT_DELAYS_MS[0] + 1)
      expect(h.sockets.length).toBe(2)
    })
  }

  it('认不出来的码按不可重试处理 —— 停下来给人看，比闷头重连强', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.live().fireOpen()
    h.live().fireMessage({ t: 'error', code: 'WHAT_IS_THIS', message: '?' })
    expect(h.last().phase).toBe('stopped')
  })
})

describe('代次：旧连接的迟到动静不许碰新连接', () => {
  it('再次 open 会关闭上一条连接，只保留新连接的失活检查', () => {
    const h = harness()
    goOnline(h)
    const old = h.live()

    h.conn.open({ nickname: '乙', cls: 'youxia', token: 'tok-next' })
    expect(old.closed).toBe(1)
    expect(h.clock.pending).toBe(1)
    h.live().fireOpen()
    expect(h.live().parsed(0)).toMatchObject({ nickname: '乙', token: 'tok-next' })
    old.fireClose()
    old.fireMessage(welcomeMsg('old-player'))
    expect(h.last().phase).toBe('welcome')
    h.conn.close()
    expect(h.clock.pending).toBe(0)
  })

  it('退避期间再次 open 会取消旧重试，不遗留计时器', () => {
    const h = harness()
    goOnline(h)
    h.live().fireClose()
    expect(h.clock.pending).toBe(1)

    h.conn.open({ nickname: '乙', cls: 'youxia' })
    expect(h.clock.pending).toBe(1)
    h.conn.close()
    expect(h.clock.pending).toBe(0)
    h.clock.advance(RECONNECT_DELAYS_MS[0] + 1)
    expect(h.sockets.length).toBe(2)
  })

  it('终止后再次 open 不会把上一次错误原因带到新入场', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.live().fireOpen()
    h.live().fireMessage({ t: 'error', code: 'BAD_MESSAGE', message: '旧入场失败' })

    h.conn.open({ nickname: '乙', cls: 'youxia' })
    expect(h.last()).toMatchObject({ phase: 'dial', attempt: 0, code: null, message: null })
  })

  it('旧 socket 迟到的 close 不会把刚活过来的新连接拆掉', () => {
    const h = harness()
    goOnline(h)
    const old = h.sockets[0]
    // 失活判定先把这条拆了，排上重连
    h.clock.advance(MSG_IDLE_MS + IDLE_CHECK_MS)
    expect(h.last().phase).toBe('retry')
    h.clock.advance(RECONNECT_DELAYS_MS[0] + 1)
    const fresh = h.live()
    expect(fresh).not.toBe(old)
    fresh.fireOpen()
    fresh.fireMessage(welcomeMsg('p9'))
    fresh.fireMessage(snapshotMsg(['p9']))
    expect(h.last().phase).toBe('online')

    // 现在旧那条的 close 才姗姗来迟
    old.fireClose()
    expect(h.conn.online).toBe(true)
    expect(h.last().phase).toBe('online')
    expect(h.sockets.length).toBe(2)
  })

  it('旧 socket 迟到的消息不会被当成新连接的首帧', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.live().fireOpen()
    const old = h.live()
    old.fireClose()
    h.clock.advance(RECONNECT_DELAYS_MS[0] + 1)
    h.live().fireOpen()
    // 旧连接的 welcome + 快照现在才到
    old.fireMessage(welcomeMsg('p1'))
    old.fireMessage(snapshotMsg(['p1']))
    expect(h.last().phase).toBe('welcome')
    expect(h.conn.online).toBe(false)
    expect(h.seen.welcome).toBe(0)
  })

  it('旧连接的失活计时器不会把新连接判成失活', () => {
    const h = harness()
    goOnline(h)
    const old = h.live()
    old.fireClose()
    h.clock.advance(RECONNECT_DELAYS_MS[0] + 1)
    h.live().fireOpen()
    h.live().fireMessage(welcomeMsg('p1'))
    h.live().fireMessage(snapshotMsg(['p1']))
    expect(h.last().phase).toBe('online')
    // 旧那条的期限老早就到了；只要它的定时器还活着，这一步就会把新连接拆掉
    h.clock.advance(IDLE_CHECK_MS * 3)
    expect(h.last().phase).toBe('online')
  })
})

describe('主动退出与失活', () => {
  it('主动退出不再重连，重复 close() 也不炸', () => {
    const h = harness()
    goOnline(h)
    h.conn.close()
    expect(h.clock.pending).toBe(0)
    expect(h.sockets[0].closed).toBe(1)
    h.conn.close()
    h.conn.close()
    h.clock.advance(120_000)
    expect(h.sockets.length).toBe(1)
    expect(h.conn.online).toBe(false)
  })

  it('退出之后 send 一律落空', () => {
    const h = harness()
    goOnline(h)
    const before = h.sockets[0].sent.length
    h.conn.close()
    h.conn.send({ t: 'chat', text: '还在吗' })
    expect(h.sockets[0].sent.length).toBe(before)
  })

  it('一段时间收不到任何服务器消息就按断线处理', () => {
    const h = harness()
    goOnline(h)
    h.clock.advance(MSG_IDLE_MS - IDLE_CHECK_MS)
    expect(h.last().phase).toBe('online')
    h.clock.advance(IDLE_CHECK_MS * 2)
    expect(h.last().phase).toBe('retry')
    expect(h.sockets[0].closed).toBe(1)
  })

  it('一直在收消息就不判失活', () => {
    const h = harness()
    goOnline(h)
    for (let i = 0; i < 40; i++) {
      h.clock.advance(500)
      h.live().fireMessage(snapshotMsg(['p1']))
    }
    expect(h.last().phase).toBe('online')
  })

  it('页面自己被冻住那一段不作数 —— 切回前台不该白重连一次', () => {
    const h = harness()
    goOnline(h)
    // 标签页切到后台，定时器被压到一分钟一次：这一轮检查迟到了 60 秒，
    // 距上一条消息也早就超过期限，但停的是我们自己
    h.clock.freeze(60_000)
    expect(h.last().phase).toBe('online')
    // 回到前台后链路要是真没了，下一个期限照样判得出来
    h.clock.advance(MSG_IDLE_MS + IDLE_CHECK_MS)
    expect(h.last().phase).toBe('retry')
  })
})

describe('不在线时发不出消息', () => {
  it('join 发送抛错时进入有限重试，不会被覆盖成 welcome', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi', token: 'tok-0' })
    const failed = h.live()
    vi.spyOn(failed, 'send').mockImplementationOnce(() => { throw new Error('send failed') })

    expect(() => failed.fireOpen()).not.toThrow()
    expect(h.last().phase).toBe('retry')
    expect(h.last().attempt).toBe(1)
    expect(failed.closed).toBe(1)
    h.clock.advance(RECONNECT_DELAYS_MS[0] + 1)
    h.live().fireOpen()
    expect(h.last().phase).toBe('welcome')
    expect(h.live().parsed(0).token).toBe('tok-0')
  })

  it('在线消息发送抛错时退出在线，重连后不补发失败操作', () => {
    const h = harness()
    goOnline(h)
    const failed = h.live()
    vi.spyOn(failed, 'send').mockImplementationOnce(() => { throw new Error('send failed') })

    expect(() => h.conn.send({ t: 'shopBuy', itemId: 'jinchuangyao', count: 1 })).not.toThrow()
    expect(h.conn.online).toBe(false)
    expect(h.last().phase).toBe('retry')
    expect(h.clock.pending).toBe(1)
    failed.fireClose()
    expect(h.last().attempt).toBe(1)
    h.clock.advance(RECONNECT_DELAYS_MS[0] + 1)
    h.live().fireOpen()
    h.live().fireMessage(welcomeMsg())
    h.live().fireMessage(snapshotMsg(['p1']))
    expect(h.live().sent.length).toBe(1)
    expect(h.live().parsed(0).t).toBe('join')
  })

  it('socket 已进入关闭但 close 尚未回调时，发送会立刻退出在线', () => {
    const h = harness()
    goOnline(h)
    const failed = h.live()
    const sent = failed.sent.length
    failed.readyState = 2

    h.conn.send({ t: 'chat', text: '在吗' })
    expect(h.conn.online).toBe(false)
    expect(h.last().phase).toBe('retry')
    expect(failed.sent.length).toBe(sent)
  })

  it('建连到首帧之间的买卖一律落空 —— 服务端会回 NOT_JOINED 而那会停掉重连', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.live().fireOpen()
    const afterJoin = h.live().sent.length
    h.conn.send({ t: 'shopBuy', itemId: 'jinchuangyao', count: 1 })
    h.live().fireMessage(welcomeMsg('p1'))
    h.conn.send({ t: 'shopBuy', itemId: 'jinchuangyao', count: 1 })
    expect(h.live().sent.length).toBe(afterJoin)
    h.live().fireMessage(snapshotMsg(['p1']))
    h.conn.send({ t: 'shopBuy', itemId: 'jinchuangyao', count: 1 })
    expect(h.live().sent.length).toBe(afterJoin + 1)
  })

  it('重试等待期间发的东西不会攒下来补发', () => {
    const h = harness()
    goOnline(h)
    h.live().fireClose()
    for (let i = 0; i < 5; i++) h.conn.send({ t: 'useItem', slot: 0 })
    h.clock.advance(RECONNECT_DELAYS_MS[0] + 1)
    h.live().fireOpen()
    h.live().fireMessage(welcomeMsg('p1'))
    h.live().fireMessage(snapshotMsg(['p1']))
    // 新连接上只发过 join 一条
    expect(h.live().sent.length).toBe(1)
    expect(h.live().parsed(0).t).toBe('join')
  })
})

describe('失活判据本身', () => {
  it('准时检查时按距上一条消息多久判', () => {
    expect(idleCheck({ sinceLastMsgMs: 0, lateMs: 0 })).toBe('alive')
    expect(idleCheck({ sinceLastMsgMs: MSG_IDLE_MS, lateMs: 0 })).toBe('alive')
    expect(idleCheck({ sinceLastMsgMs: MSG_IDLE_MS + 1, lateMs: 0 })).toBe('inactive')
  })

  it('自己迟到得太多时先不判 —— 顺序反过来就会每次切回前台都误判一次', () => {
    expect(idleCheck({ sinceLastMsgMs: 60_000, lateMs: IDLE_LATE_MS + 1 })).toBe('recount')
    expect(idleCheck({ sinceLastMsgMs: 60_000, lateMs: IDLE_LATE_MS })).toBe('inactive')
  })
})

describe('畸形消息不能打断消息泵', () => {
  it('JSON null 消息被忽略 —— 状态不动，也不会抛', () => {
    const h = harness()
    goOnline(h)
    expect(() => h.live().fireMessage(null)).not.toThrow()
    expect(h.last().phase).toBe('online')
    expect(h.seen.snapshots).toBe(1)
  })

  it('缺 players 数组的 snapshot 当没收到 —— 不判首帧、不往上交、不抛', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.live().fireOpen()
    h.live().fireMessage(welcomeMsg('p1'))
    expect(() => h.live().fireMessage({ t: 'snapshot', tick: 1, ackSeq: -1, self: { skillCds: [] } })).not.toThrow()
    expect(h.last().phase).toBe('first')
    expect(h.seen.snapshots).toBe(0)
    // 在线后形状不对的 snapshot 同样不往上交
    h.live().fireMessage(snapshotMsg(['p1']))
    expect(h.last().phase).toBe('online')
    expect(() => h.live().fireMessage({ t: 'snapshot', tick: 2, ackSeq: 0, self: { skillCds: [] } })).not.toThrow()
    expect(h.seen.snapshots).toBe(1)
    expect(h.conn.online).toBe(true)
  })

  it('players 里混进空项时首帧判定不抛 —— 空项跳过', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.live().fireOpen()
    h.live().fireMessage(welcomeMsg('p1'))
    expect(() => h.live().fireMessage({
      t: 'snapshot', tick: 1, ackSeq: -1, self: { skillCds: [] },
      players: [null, { id: 'p1' }], mobs: [], drops: [],
      projectiles: [], fields: [], gathered: [],
    })).not.toThrow()
    expect(h.last().phase).toBe('online')
  })
})

describe('快照与事件的形状：场景那一侧无条件解引用，缺字段不能往上交', () => {
  const full = (): Record<string, unknown> => snapshotMsg(['p1']) as Record<string, unknown>
  const without = (key: string): Record<string, unknown> => {
    const m = full()
    delete m[key]
    return m
  }

  it('缺 self 的 snapshot 当没收到 —— 场景会当场崩在 netToState', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.live().fireOpen()
    h.live().fireMessage(welcomeMsg('p1'))
    const before = h.seen.snapshots
    expect(() => h.live().fireMessage(without('self'))).not.toThrow()
    expect(h.seen.snapshots).toBe(before)
    expect(h.last().phase).toBe('first')
  })

  it('self 缺 skillCds 的 snapshot 当没收到 —— 场景层 [...self.skillCds] 会当场崩', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.live().fireOpen()
    h.live().fireMessage(welcomeMsg('p1'))
    const before = h.seen.snapshots
    const m = full()
    m.self = {}
    expect(() => h.live().fireMessage(m)).not.toThrow()
    expect(h.seen.snapshots).toBe(before)
    expect(h.last().phase).toBe('first')
  })

  it('缺 mobs 的 snapshot 当没收到 —— 插值缓冲取样时会崩', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.live().fireOpen()
    h.live().fireMessage(welcomeMsg('p1'))
    const before = h.seen.snapshots
    expect(() => h.live().fireMessage(without('mobs'))).not.toThrow()
    expect(h.seen.snapshots).toBe(before)
    expect(h.last().phase).toBe('first')
  })

  it('tick 不是有限数的 snapshot 当没收到 —— ServerClock 会被 NaN 毒死', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.live().fireOpen()
    h.live().fireMessage(welcomeMsg('p1'))
    const before = h.seen.snapshots
    const m = full()
    m.tick = null
    expect(() => h.live().fireMessage(m)).not.toThrow()
    expect(h.seen.snapshots).toBe(before)
    expect(h.last().phase).toBe('first')
  })

  it('ackSeq 不是有限数的 snapshot 当没收到 —— 和解会丢掉全部待判决输入', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.live().fireOpen()
    h.live().fireMessage(welcomeMsg('p1'))
    const before = h.seen.snapshots
    const m = full()
    m.ackSeq = null
    expect(() => h.live().fireMessage(m)).not.toThrow()
    expect(h.seen.snapshots).toBe(before)
    expect(h.last().phase).toBe('first')
  })

  it('players 里的空项被过滤掉后才往上交 —— 场景的 find / filter 不防空项', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.live().fireOpen()
    h.live().fireMessage(welcomeMsg('p1'))
    const m = full()
    m.players = [null, { id: 'p1' }]
    h.live().fireMessage(m)
    expect(h.last().phase).toBe('online')
    expect(h.seen.lastSnapshot?.players).toEqual([{ id: 'p1' }])
  })

  it('其余五个数组里的空项也要过滤 —— 场景对它们同样无条件解引用', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.live().fireOpen()
    h.live().fireMessage(welcomeMsg('p1'))
    const m = full()
    m.mobs = [null, { id: 'm1' }]
    m.drops = [null, { id: 'd1' }]
    m.projectiles = [null, { id: 'pr1' }]
    m.fields = [null, { id: 'f1' }]
    m.gathered = [null, 'g1']
    expect(() => h.live().fireMessage(m)).not.toThrow()
    expect(h.seen.lastSnapshot?.mobs).toEqual([{ id: 'm1' }])
    expect(h.seen.lastSnapshot?.drops).toEqual([{ id: 'd1' }])
    expect(h.seen.lastSnapshot?.projectiles).toEqual([{ id: 'pr1' }])
    expect(h.seen.lastSnapshot?.fields).toEqual([{ id: 'f1' }])
    expect(h.seen.lastSnapshot?.gathered).toEqual(['g1'])
  })

  it('缺 evs 的 events 当没收到 —— 场景的 for-of 会崩', () => {
    const h = harness()
    goOnline(h)
    const before = h.seen.events
    expect(() => h.live().fireMessage({ t: 'events' })).not.toThrow()
    expect(h.seen.events).toBe(before)
  })

  it('events 里的空项被过滤掉后才往上交 —— 场景的 showEvent 不防空项', () => {
    const h = harness()
    goOnline(h)
    const before = h.seen.events
    expect(() => h.live().fireMessage({
      t: 'events', evs: [null, { type: 'hit' }, 3, { type: 'cast' }],
    })).not.toThrow()
    expect(h.seen.events).toBe(before + 1)
    expect(h.seen.lastEvents?.evs).toEqual([{ type: 'hit' }, { type: 'cast' }])
  })
})

describe('maxGapMs 只量两条服务器消息之间的间隔', () => {
  it('建连到首帧的那段时间不算进去 —— 那是握手，不是消息间隔', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.clock.advance(4000) // 假设握手用了 4 秒
    h.live().fireOpen()
    h.clock.advance(1500) // 服务端处理 + 回包在路上
    h.live().fireMessage(welcomeMsg()) // 第一条服务器消息
    expect(h.conn.maxGapMs).toBe(0)
    h.clock.advance(120)
    h.live().fireMessage(snapshotMsg(['p1']))
    expect(h.conn.maxGapMs).toBe(120)
    h.clock.advance(50)
    h.live().fireMessage(snapshotMsg(['p1']))
    expect(h.conn.maxGapMs).toBe(120)
  })

  it('重连后的第一条消息同样不计进去', () => {
    const h = harness()
    goOnline(h)
    h.live().fireClose()
    h.clock.advance(RECONNECT_DELAYS_MS[0] + 1)
    h.live().fireOpen()
    h.clock.advance(3000)
    h.live().fireMessage(welcomeMsg('p2'))
    expect(h.conn.maxGapMs).toBe(0)
    h.clock.advance(80)
    h.live().fireMessage(snapshotMsg(['p2']))
    expect(h.conn.maxGapMs).toBe(80)
  })

  it('新一轮连接清零上一轮观测值 —— 复核脚本读到的必须是这一轮的间隔', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.live().fireOpen()
    h.live().fireMessage(welcomeMsg())
    h.clock.advance(500)
    h.live().fireMessage(snapshotMsg(['p1']))
    expect(h.conn.maxGapMs).toBe(500)

    // 自动重连
    h.live().fireClose()
    h.clock.advance(RECONNECT_DELAYS_MS[0] + 1)
    h.live().fireOpen()
    expect(h.conn.maxGapMs, '重连').toBe(0)

    // 手动重开的一轮
    h.conn.close()
    h.conn.open({ nickname: '乙', cls: 'haojie' })
    expect(h.conn.maxGapMs, '手动重开').toBe(0)
  })
})

// 审计/测试强化，未修复产品代码。
// 依据：DEFERRED.md 指出「Connection 的重连退避只有行为测试，没有对
// 『页面隐藏很久后回来』的时钟跳变做专门断言」。下面几条把假时钟下
// 「冻结 → 解冻」的退避与失活行为钉住，确保以后改计时逻辑时不会把
// 后台标签页的回来路径弄坏。
describe('审计：页面冻结前后的退避与失活', () => {
  it('退避计时器跨过页面冻结只响一次 —— 解冻时补上，不会重复建连', () => {
    const h = harness()
    goOnline(h)
    h.live().fireClose()
    expect(h.last().phase).toBe('retry')
    h.clock.freeze(60_000) // 冻结期间退避计时器到期
    expect(h.sockets.length).toBe(2)
    expect(h.last().phase).toBe('dial')
    h.clock.advance(IDLE_CHECK_MS)
    expect(h.sockets.length).toBe(2)
  })

  it('逐条退避在冻结驱动下序列不变 —— 每次还是同一个延迟', () => {
    const h = harness()
    goOnline(h)
    for (let i = 0; i < RECONNECT_DELAYS_MS.length; i++) {
      const dialed = h.sockets.length
      h.live().fireClose()
      expect(h.last().phase).toBe('retry')
      expect(h.last().attempt).toBe(i + 1)
      h.clock.freeze(RECONNECT_DELAYS_MS[i] + 1)
      expect(h.sockets.length).toBe(dialed + 1)
      h.live().fireOpen()
    }
    h.live().fireClose()
    expect(h.last().phase).toBe('stopped')
  })

  it('终止之后隔着一次长冻结再手动重试，次数照样从头算', () => {
    const h = harness()
    goOnline(h)
    for (const d of RECONNECT_DELAYS_MS) {
      h.live().fireClose()
      h.clock.advance(d + 1)
      h.live().fireOpen()
    }
    h.live().fireClose()
    expect(h.last().phase).toBe('stopped')
    h.clock.freeze(120_000) // 玩家离开很久才回来
    expect(h.last().phase).toBe('stopped')
    h.conn.retry()
    expect(h.last().phase).toBe('dial')
    expect(h.conn.state.attempt).toBe(0)
    expect(h.conn.state.resumed).toBe(true)
  })

  it('握手途中页面被冻住，回来后等首帧的期限照样算得出来', () => {
    const h = harness()
    h.conn.open({ nickname: '甲', cls: 'jianshi' })
    h.live().fireOpen()
    h.live().fireMessage(welcomeMsg('p1'))
    expect(h.last().phase).toBe('first')
    h.clock.freeze(60_000) // 冻结期间失活检查到期 → 判成「停的是我们自己」
    expect(h.last().phase).toBe('first')
    h.clock.advance(MSG_IDLE_MS + IDLE_CHECK_MS)
    expect(h.last().phase).toBe('retry')
  })
})
