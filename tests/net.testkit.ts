/**
 * 最小的 ws.WebSocket 替身，供 net.ts 的 attachConnection 单测用：
 * 只实现用到的那几个面（on / send / close / terminate / ping /
 * bufferedAmount / readyState+OPEN），不连真网络。
 */
export class FakeWebSocket {
  readonly OPEN = 1
  readyState = 1
  closed = false
  terminated = false
  /** 发送缓冲。慢连接的用例直接改这个数 */
  bufferedAmount = 0
  /** 挨了几次 ping */
  pings = 0
  readonly received: unknown[] = []
  private listeners: Record<string, Array<(...args: unknown[]) => void>> = {}

  on(event: string, cb: (...args: unknown[]) => void): void {
    ;(this.listeners[event] ??= []).push(cb)
  }

  send(json: string): void {
    this.received.push(JSON.parse(json))
  }

  close(): void {
    this.closed = true
    this.readyState = 3
  }

  terminate(): void {
    this.terminated = true
    this.closed = true
    this.readyState = 3
  }

  ping(): void {
    this.pings += 1
  }

  emit(event: string, ...args: unknown[]): void {
    for (const cb of this.listeners[event] ?? []) cb(...args)
  }

  last(): unknown {
    return this.received[this.received.length - 1]
  }
}

export function sendMsg(ws: FakeWebSocket, msg: Record<string, unknown>): void {
  ws.emit('message', JSON.stringify(msg))
}

export function join(
  ws: FakeWebSocket,
  opts: { nickname?: string; cls?: string; token?: string; ver?: number } = {},
): void {
  const msg: Record<string, unknown> = { t: 'join', nickname: opts.nickname ?? '甲', cls: opts.cls ?? 'jianshi' }
  if (opts.token) msg.token = opts.token
  // 不带 ver 就是引入版本握手之前的那种页面，缺省视为 1
  if (opts.ver !== undefined) msg.ver = opts.ver
  sendMsg(ws, msg)
}
