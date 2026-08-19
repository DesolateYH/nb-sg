import type { Input } from '../../shared/types'

/** 键位照搬《QQ三国》官方设定，见 spec 第 8 节 */
export const KEY = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  jump: 'Space',
  attack: 'KeyA',
  skill: 'KeyS',
  useMedicine: 'KeyD',
  pickup: 'KeyC',
  bag: 'F2',
  chat: 'Enter',
  cancel: 'Escape',
} as const

/** 这些键按下时必须阻止浏览器默认行为（方向键/空格滚动页面，F2 保留位） */
const PREVENT = new Set<string>([
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'F2',
])

export class Keys {
  private held = new Set<string>()
  private pressed = new Set<string>()
  /** 聊天输入激活时，除 Enter/Escape 外所有游戏按键失效 */
  chatActive = false

  private onDown = (e: KeyboardEvent): void => {
    if (PREVENT.has(e.code)) e.preventDefault()
    if (this.chatActive && e.code !== KEY.chat && e.code !== KEY.cancel) return
    if (!this.held.has(e.code)) this.pressed.add(e.code)
    this.held.add(e.code)
  }

  private onUp = (e: KeyboardEvent): void => {
    if (PREVENT.has(e.code)) e.preventDefault()
    this.held.delete(e.code)
  }

  private onBlur = (): void => {
    this.held.clear()
  }

  attach(): void {
    window.addEventListener('keydown', this.onDown)
    window.addEventListener('keyup', this.onUp)
    window.addEventListener('blur', this.onBlur)
  }

  detach(): void {
    window.removeEventListener('keydown', this.onDown)
    window.removeEventListener('keyup', this.onUp)
    window.removeEventListener('blur', this.onBlur)
  }

  /** 采样当前持续按住的移动/攻击键 */
  sample(): Omit<Input, 'seq'> {
    if (this.chatActive) {
      return { left: false, right: false, jump: false, attack: false, skill: false }
    }
    return {
      left: this.held.has(KEY.left),
      right: this.held.has(KEY.right),
      jump: this.held.has(KEY.jump),
      attack: this.held.has(KEY.attack),
      skill: this.held.has(KEY.skill),
    }
  }

  /** 取一次「本帧刚按下」的边沿，取走即清除 */
  consumePress(code: string): boolean {
    if (!this.pressed.has(code)) return false
    this.pressed.delete(code)
    return true
  }

  clearPresses(): void {
    this.pressed.clear()
  }
}
