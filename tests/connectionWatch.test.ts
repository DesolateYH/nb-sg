import { describe, it, expect } from 'vitest'
import { ConnectionWatch, type ExpireReason } from '../server/infrastructure/connectionWatch'

/** 假时钟：三条期限全是时间判定，用真时间测等于让用例去等半分钟 */
function fakeClock() {
  let t = 1_000_000
  return { now: () => t, advance: (ms: number) => { t += ms } }
}

class FakeSocket {
  readyState = 1
  bufferedAmount = 0
  pings = 0
  closed = false
  terminated = false
  ping(): void { this.pings += 1 }
  close(): void { this.closed = true }
  terminate(): void { this.terminated = true; this.readyState = 3 }
}

function setup(over: Partial<{
  pingIntervalMs: number
  pongTimeoutMs: number
  joinDeadlineMs: number
  sendBufferMax: number
  slowGraceMs: number
  closeGraceMs: number
}> = {}) {
  const c = fakeClock()
  const watch = new ConnectionWatch({
    pingIntervalMs: 10_000,
    pongTimeoutMs: 30_000,
    joinDeadlineMs: 10_000,
    sendBufferMax: 64 * 1024,
    slowGraceMs: 3_000,
    closeGraceMs: 1_000,
    now: c.now,
    ...over,
  })
  const ws = new FakeSocket()
  const reasons: ExpireReason[] = []
  watch.add(ws, { onExpire: (r) => reasons.push(r) })
  return { c, watch, ws, reasons }
}

describe('入场期限', () => {
  it('连上之后一直不入场，到点回一句话再关', () => {
    const { c, watch, ws, reasons } = setup()
    c.advance(9_000)
    watch.sweep()
    expect(ws.closed).toBe(false)
    c.advance(1_000)
    watch.sweep()
    expect(reasons).toEqual(['join'])
    expect(ws.closed).toBe(true)
  })

  it('入场成功之后不再看这条期限 —— 否则正在玩的人会被当成没说话的连接关掉', () => {
    const { c, watch, ws, reasons } = setup()
    watch.markJoined(ws)
    c.advance(60_000)
    watch.sweep()
    expect(reasons).toEqual([])
    expect(ws.closed).toBe(false)
  })

  it('close 之后对面没反应就强关，不等 ws 自己那 30 秒', () => {
    // close() 只是把关闭帧排进队列；队列堵着的时候它永远发不出去，
    // 而这条连接还占着房间名额和那个 token
    const { c, watch, ws } = setup()
    c.advance(10_000)
    watch.sweep()
    expect(ws.terminated).toBe(false)
    c.advance(1_000)
    watch.sweep()
    expect(ws.terminated).toBe(true)
    expect(watch.size).toBe(0)
  })
})

describe('失活（ping / pong）', () => {
  it('按间隔发 ping，不是每次扫描都发', () => {
    const { c, watch, ws } = setup()
    watch.markJoined(ws)
    for (let i = 0; i < 9; i++) { c.advance(1_000); watch.sweep() }
    expect(ws.pings).toBe(0)
    c.advance(1_000)
    watch.sweep()
    expect(ws.pings).toBe(1)
  })

  it('一直不回 pong 就 terminate，而不是 close', () => {
    // 对面已经不回话了，close 要等一个永远不会来的关闭帧
    const { c, watch, ws } = setup()
    watch.markJoined(ws)
    c.advance(30_000)
    watch.sweep()
    expect(ws.terminated).toBe(true)
    expect(ws.closed).toBe(false)
    expect(watch.size).toBe(0)
  })

  it('回了 pong 就重新计时', () => {
    const { c, watch, ws } = setup()
    watch.markJoined(ws)
    c.advance(25_000)
    watch.markAlive(ws)
    c.advance(25_000)
    watch.sweep()
    expect(ws.terminated).toBe(false)
  })

  it('失活比心跳先判，免得刚发出去的 ping 把这条死连接一直续下去', () => {
    const { c, watch, ws } = setup()
    watch.markJoined(ws)
    c.advance(10_000); watch.sweep() // 第一次 ping
    c.advance(10_000); watch.sweep()
    c.advance(10_000); watch.sweep() // 到 30 秒，三次都没回
    expect(ws.terminated).toBe(true)
  })
})

describe('时钟回拨', () => {
  it('NTP 回拨后按已走过的等待强关 CLOSING 连接 —— 名额和 token 不被占死', () => {
    const { c, watch, ws } = setup()
    c.advance(10_000); watch.sweep() // 入场期限到，close 后排 1 秒强关
    expect(ws.closed).toBe(true)
    c.advance(500); watch.sweep()
    expect(ws.terminated).toBe(false)
    c.advance(-300_000); watch.sweep() // 时钟回拨 5 分钟，下一次扫描马上看到
    c.advance(500); watch.sweep() // 已经等够 1 秒
    expect(ws.terminated).toBe(true)
    expect(watch.size).toBe(0)
  })

  it('回拨后失活期限照常生效，不会把连接永远留在表里', () => {
    const { c, watch, ws } = setup()
    watch.markJoined(ws)
    c.advance(20_000); watch.sweep()
    expect(ws.terminated).toBe(false)
    c.advance(-300_000); watch.sweep() // 回拨被下一次扫描看到
    c.advance(10_000); watch.sweep() // 合计 30 秒没回 pong
    expect(ws.terminated).toBe(true)
    expect(watch.size).toBe(0)
  })
})

describe('慢连接', () => {
  it('缓冲持续超上限才算，偶尔冒尖不算', () => {
    // 健康连接的 bufferedAmount 本来就不总是 0：zlib 走线程池，
    // 刚 send 出去还没压完的那几条挂在队列上（实测 p95 8.6KB）
    const { c, watch, ws, reasons } = setup()
    watch.markJoined(ws)
    ws.bufferedAmount = 100 * 1024
    c.advance(1_000); watch.sweep()
    ws.bufferedAmount = 0
    c.advance(1_000); watch.sweep()
    ws.bufferedAmount = 100 * 1024
    c.advance(1_000); watch.sweep()
    c.advance(1_000); watch.sweep()
    expect(reasons).toEqual([])
  })

  it('一直超上限就回一句可读的话再关', () => {
    // 从「第一次看见它超上限」起算 slowGraceMs，所以是四次扫描：
    // 第一次开始计时，第四次时已经连着超了 3 秒
    const { c, watch, ws, reasons } = setup()
    watch.markJoined(ws)
    ws.bufferedAmount = 100 * 1024
    for (let i = 0; i < 3; i++) {
      c.advance(1_000); watch.sweep()
      expect(reasons).toEqual([])
    }
    c.advance(1_000); watch.sweep()
    expect(reasons).toEqual(['slow'])
    expect(ws.closed).toBe(true)
  })

  it('刚好等于上限不算超 —— 上限是「超出」的边界', () => {
    const { c, watch, ws, reasons } = setup()
    watch.markJoined(ws)
    ws.bufferedAmount = 64 * 1024
    for (let i = 0; i < 10; i++) { c.advance(1_000); watch.sweep() }
    expect(reasons).toEqual([])
  })
})

describe('计时表本身', () => {
  it('drop 之后不再扫它 —— 连接关了还留在表里就是一条永远被 ping 的死连接', () => {
    const { c, watch, ws, reasons } = setup()
    watch.drop(ws)
    c.advance(60_000)
    watch.sweep()
    expect(reasons).toEqual([])
    expect(ws.terminated).toBe(false)
    expect(watch.size).toBe(0)
  })

  it('对端自己关掉的连接在下一次扫描时被清出表', () => {
    const { watch, ws } = setup()
    ws.readyState = 3
    watch.sweep()
    expect(watch.size).toBe(0)
  })

  it('已经开始关的连接不再挨 ping', () => {
    const { c, watch, ws } = setup()
    c.advance(10_000)
    watch.sweep() // 入场期限到点，close
    const pings = ws.pings
    c.advance(500)
    watch.sweep()
    expect(ws.pings).toBe(pings)
  })

  it('同一条连接重复登记不清除已入场状态 —— 否则正在玩的人会被当成没入场关掉', () => {
    const { c, watch, ws, reasons } = setup()
    watch.markJoined(ws)
    watch.add(ws, { onExpire: (r) => reasons.push(r) })
    // 超过入场期限，但没到失活期限：已入场的连接不该被这条期限回收
    c.advance(15_000)
    watch.sweep()
    expect(reasons).toEqual([])
    expect(ws.closed).toBe(false)
    expect(watch.size).toBe(1)
  })

  it('重复登记时换成最后一次的回调', () => {
    const { c, watch, ws } = setup()
    const later: ExpireReason[] = []
    watch.add(ws, { onExpire: (r) => later.push(r) })
    c.advance(10_000)
    watch.sweep()
    expect(later).toEqual(['join'])
  })

  it('上层主动关闭的已入场连接也按关闭宽限强关，不等失活期限', () => {
    const { c, watch, ws, reasons } = setup()
    watch.markJoined(ws)
    ws.readyState = 2 // BAD_MESSAGE 等上层拒绝已调用 close，但对端没回关闭帧

    watch.sweep()
    c.advance(999)
    watch.sweep()
    expect(ws.terminated).toBe(false)
    // 关闭握手期间收到 pong 也不能延长资源占用时间。
    watch.markAlive(ws)
    c.advance(1)
    watch.sweep()

    expect(ws.terminated).toBe(true)
    expect(watch.size).toBe(0)
    expect(ws.pings).toBe(0)
    expect(reasons).toEqual([])
  })
})

describe('墙钟前向大跳', () => {
  function jumpSetup() {
    let wall = 1_000_000
    let mono = 100
    const watch = new ConnectionWatch({
      pingIntervalMs: 10_000,
      pongTimeoutMs: 30_000,
      joinDeadlineMs: 10_000,
      sendBufferMax: 64 * 1024,
      slowGraceMs: 3_000,
      closeGraceMs: 1_000,
      now: () => wall,
      monotonicNow: () => mono,
    })
    const ws = new FakeSocket()
    const reasons: ExpireReason[] = []
    watch.add(ws, { onExpire: (r) => reasons.push(r) })
    return {
      watch, ws, reasons,
      advance: (dw: number, dm: number) => { wall += dw; mono += dm },
    }
  }

  it('VM 恢复 +1 天不会一次踢光健康的已入场连接', () => {
    const s = jumpSetup()
    s.watch.markJoined(s.ws)
    s.advance(86_400_000, 1_000)
    s.watch.sweep()
    expect(s.ws.terminated).toBe(false)
    expect(s.ws.closed).toBe(false)
    expect(s.reasons).toEqual([])
    expect(s.watch.size).toBe(1)
    // 跳变之后仍按单调时间正常推进心跳
    s.advance(10_000, 10_000)
    s.watch.sweep()
    expect(s.ws.pings).toBe(1)
  })

  it('生产默认（没注入 now）会自动挂上单调钟，前跳识别不是摆设', () => {
    expect(new ConnectionWatch().clockArmed).toBe(true)
    // 注入假墙钟的既有用法必须保持关闭，否则假墙钟大跳会被当成校准
    expect(new ConnectionWatch({ now: () => 1_000_000 }).clockArmed).toBe(false)
  })

  it('+45 秒的短 VM 恢复也不能一次踢光健康连接', () => {
    const s = jumpSetup()
    s.watch.markJoined(s.ws)
    s.advance(45_000, 0)
    s.watch.sweep()
    expect(s.ws.terminated).toBe(false)
    expect(s.ws.closed).toBe(false)
    expect(s.reasons).toEqual([])
    expect(s.watch.size).toBe(1)
  })

  it('未注入单调钟的既有用法不变：单次大墙钟跳仍代表时间流逝', () => {
    const { c, watch, ws } = setup()
    watch.markJoined(ws)
    c.advance(30_000)
    watch.sweep()
    expect(ws.terminated).toBe(true)
  })
})
