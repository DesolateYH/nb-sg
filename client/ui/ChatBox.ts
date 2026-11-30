import type { Keys } from '../input/Keys'
import { CHAT_MAX_LEN } from '../../shared/constants'

/**
 * 聊天输入用原生 <input>，因为 Phaser 的 canvas 内没有真正的文本输入，
 * 中文输入法在 canvas 上无法候选。别人的发言仍走 Phaser Text 渲染成气泡。
 */
export class ChatBox {
  private el: HTMLInputElement
  private listeners = new AbortController()

  constructor(private onSend: (text: string) => void, private keys: Keys) {
    this.el = document.getElementById('chat-input') as HTMLInputElement
    // index.html 里那个 maxlength="100" 只是无 JS 时的兜底；真正生效的上限
    // 必须从常量来，否则服务端一改 CHAT_MAX_LEN，客户端还在按旧长度收字，
    // 玩家打了一长段发出去才发现被截掉
    this.el.maxLength = CHAT_MAX_LEN
    this.el.addEventListener('keydown', (e) => {
      e.stopPropagation()
      // Enter / Escape 也用于确认或取消输入法候选；229 兼容未标 isComposing 的事件。
      if (e.isComposing || e.keyCode === 229) return
      if (e.key === 'Enter') {
        const text = this.el.value.trim()
        if (text) this.onSend(text)
        this.close()
      } else if (e.key === 'Escape') {
        this.close()
      }
    }, { signal: this.listeners.signal })
  }

  get isOpen(): boolean {
    return !this.el.hidden
  }

  open(): void {
    this.el.hidden = false
    this.el.value = ''
    this.el.focus()
    // 按持有者登记：菜单可能还开着，关聊天不能替它撤掉挡键闸。
    this.keys.uiGate('chat', true)
  }

  close(): void {
    this.el.hidden = true
    this.el.value = ''
    this.el.blur()
    this.keys.uiGate('chat', false)
  }

  /** 输入框属于页面，场景结束时只关闭并摘掉本实例的监听。 */
  destroy(): void {
    if (this.listeners.signal.aborted) return
    this.listeners.abort()
    this.close()
  }
}
