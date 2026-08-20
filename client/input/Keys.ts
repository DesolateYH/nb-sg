/**
 * 键位。移动与普攻归了鼠标右键，所以原来的 ←→ / 空格 / A 全部空出来。
 * 技能挪到 Q（LoL 习惯），停手 S，其余照搬《QQ三国》原作。
 */
export const KEY = {
  skill: 'KeyQ',
  stop: 'KeyS',
  useMedicine: 'KeyD',
  pickup: 'KeyC',
  bag: 'F2',
  chat: 'Enter',
  cancel: 'Escape',
} as const

/** 按下时要阻止浏览器默认行为（空格滚动页面，F2 保留位） */
const PREVENT = new Set<string>(['Space', 'F2'])

/**
 * 只做「本帧刚按下」的边沿采样。没有按住型输入了——
 * 移动是右键点地一次性下命令，不需要每帧问「方向键还按着吗」。
 */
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
