import { RECONNECT_DELAYS_MS } from '../../shared/constants'
import type { ClassId } from '../../shared/types'
import type { ClientMsg, ServerMsg } from '../../shared/protocol'

export interface JoinArgs {
  nickname: string
  cls: ClassId
  token?: string
}

export interface ConnHandlers {
  onWelcome(msg: Extract<ServerMsg, { t: 'welcome' }>): void
  onSnapshot(msg: Extract<ServerMsg, { t: 'snapshot' }>): void
  onChat(msg: Extract<ServerMsg, { t: 'chat' }>): void
  onEvent(msg: Extract<ServerMsg, { t: 'event' }>): void
  onError(msg: Extract<ServerMsg, { t: 'error' }>): void
  onReconnecting(attempt: number): void
  onGiveUp(): void
}

export function serverUrl(): string {
  if (import.meta.env.DEV) return 'ws://localhost:3000'
  const proto = location.protocol === 'https:' ? 'wss' : 'ws'
  return `${proto}://${location.host}`
}

export class Connection {
  private ws: WebSocket | null = null
  private join: JoinArgs | null = null
  private attempt = 0
  private closedByUs = false
  private retryTimer: number | null = null

  constructor(private url: string, private handlers: ConnHandlers) {}

  open(join: JoinArgs): void {
    this.join = join
    this.closedByUs = false
    this.dial()
  }

  private dial(): void {
    const ws = new WebSocket(this.url)
    this.ws = ws

    ws.addEventListener('open', () => {
      this.attempt = 0
      const j = this.join
      if (!j) return
      // 重连时带上 token，服务端据此恢复同一角色
      const token = localStorage.getItem('sg_token') ?? j.token
      this.send({ t: 'join', nickname: j.nickname, cls: j.cls, ...(token ? { token } : {}) })
    })

    ws.addEventListener('message', (e) => {
      let msg: ServerMsg
      try {
        msg = JSON.parse(String(e.data)) as ServerMsg
      } catch {
        return
      }
      switch (msg.t) {
        case 'welcome': this.handlers.onWelcome(msg); break
        case 'snapshot': this.handlers.onSnapshot(msg); break
        case 'chat': this.handlers.onChat(msg); break
        case 'event': this.handlers.onEvent(msg); break
        case 'error': this.handlers.onError(msg); break
      }
    })

    ws.addEventListener('close', () => {
      this.ws = null
      if (this.closedByUs) return
      this.scheduleRetry()
    })
  }

  private scheduleRetry(): void {
    if (this.attempt >= RECONNECT_DELAYS_MS.length) {
      this.handlers.onGiveUp()
      return
    }
    const delay = RECONNECT_DELAYS_MS[this.attempt]
    this.attempt += 1
    this.handlers.onReconnecting(this.attempt)
    this.retryTimer = window.setTimeout(() => this.dial(), delay)
  }

  send(msg: ClientMsg): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg))
    }
  }

  close(): void {
    this.closedByUs = true
    if (this.retryTimer !== null) window.clearTimeout(this.retryTimer)
    this.ws?.close()
    this.ws = null
  }
}
