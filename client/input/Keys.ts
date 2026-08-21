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
  /**
   * 菜单。F1 在 Chrome 里会打开帮助页，C/D/S/Q 都被占了，所以取 Tab。
   * 原作没有「统一菜单」这个东西，这个键是 demo 自己定的。
   */
  menu: 'Tab',
  chat: 'Enter',
  cancel: 'Escape',
} as const

/** 按下时要阻止浏览器默认行为（空格滚动页面，F2 保留位，Tab 会移动焦点） */
const PREVENT = new Set<string>(['Space', 'F2', 'Tab'])

/** UI 挡着时仍然放行的键：开关 UI 自己的那几个 */
const UI_ALLOWED = new Set<string>([KEY.chat, KEY.cancel, KEY.menu, KEY.bag])

/**
 * 只做「本帧刚按下」的边沿采样。没有按住型输入了——
 * 移动是右键点地一次性下命令，不需要每帧问「方向键还按着吗」。
 */
export class Keys {
  private held = new Set<string>()
  private pressed = new Set<string>()
  /**
   * 有 UI 挡在前面（聊天输入 或 菜单）时，除 UI_ALLOWED 那几个外所有游戏按键失效。
   * 聊天与菜单共用这一个闸——不然在菜单里按 D 会喝掉一瓶金创药。
   */
  uiActive = false

  private onDown = (e: KeyboardEvent): void => {
    if (PREVENT.has(e.code)) e.preventDefault()
    if (this.uiActive && !UI_ALLOWED.has(e.code)) return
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
