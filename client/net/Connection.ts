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
  onClose(): void
}

export function serverUrl(): string {
  if (import.meta.env.DEV) return 'ws://localhost:3000'
  const proto = location.protocol === 'https:' ? 'wss' : 'ws'
  return `${proto}://${location.host}`
}

export class Connection {
  private ws: WebSocket | null = null

  constructor(private url: string, private handlers: ConnHandlers) {}

  open(join: JoinArgs): void {
    const ws = new WebSocket(this.url)
    this.ws = ws
    ws.addEventListener('open', () => {
      this.send({
        t: 'join',
        nickname: join.nickname,
        cls: join.cls,
        ...(join.token ? { token: join.token } : {}),
      })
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
    ws.addEventListener('close', () => this.handlers.onClose())
  }

  send(msg: ClientMsg): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg))
    }
  }

  close(): void {
    this.ws?.close()
    this.ws = null
  }
}
