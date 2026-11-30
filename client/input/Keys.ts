/**
 * 键位。移动与普攻归了鼠标右键，所以原来的 ←→ / 空格 / A 全部空出来。
 * 技能是数字键 1~7（原作的快捷栏就是数字键），停手 S，其余照搬《QQ三国》原作。
 * 第 2 轮之前技能是 Q，那是「一个职业只有一招」时代的键位。
 */
import { isUiAllowed } from './uiAllowedKeys'

export const KEY = {
  /**
   * 技能栏。**原作的快捷栏就是数字键**，而 1~7 在这个 demo 里完全空着
   * （Q/S/D/C/F2/Tab 都占着别的）。下标 = 技能栏槽位。
   *
   * 第 2 轮之前这里是 `skill: 'KeyQ'` —— 那是「一个职业只有一招」时代的键位。
   */
  slots: ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7'],
  stop: 'KeyS',
  useMedicine: 'KeyD',
  pickup: 'KeyC',
  bag: 'F2',
  /**
   * 与 NPC 交易。E 是这类「和面前的东西互动」的通用键位，
   * 而且是 WASD 手位边上唯一还空着的字母键（Q/S/D/C 都占了）。
   */
  shop: 'KeyE',
  /**
   * 菜单。F1 在 Chrome 里会打开帮助页，C/D/S/Q 都被占了，所以取 Tab。
   * 原作没有「统一菜单」这个东西，这个键是 demo 自己定的。
   */
  menu: 'Tab',
  chat: 'Enter',
  cancel: 'Escape',
  /**
   * 全屏世界地图。M = map，而 M 在这套键位里完全空着。
   * 小地图那张只有 168 px，四千八的世界读不出「哪座驿站在哪」。
   */
  map: 'KeyM',
} as const

/**
 * 按下时要阻止浏览器默认行为的键。
 *
 * 原来只有 `Space` / `F2` / `Tab` 三个，理由是「空格滚页面、Tab 移焦点」——
 * 只考虑了浏览器自己。但插件的 content script 普遍先看 `defaultPrevented`
 * 再决定要不要接手，漏掉的键到它那侧就是一路放行；而 `D`（金创药）、
 * `C`（拾取）、`S`（停手）正好是 Vimium 这类插件的常用键位。
 * 所以这里改成**游戏用到的键全进来**，从 KEY 现算而不是手写第二份清单
 * —— 手写的那份迟早和 KEY 对不上。
 */
export const PREVENT = new Set<string>([
  // **必须摊平**：KEY.slots 是数组，不摊平的话整个数组会被当成一个 key
  // 塞进 Set，七个数字键一个都进不去 —— 到浏览器插件那侧就是一路放行
  ...Object.values(KEY).flatMap((v) => (Array.isArray(v) ? [...v] : [v])),
  'Space',
])

/**
 * 焦点在输入框里时，其余键一律放行（要能打字），但这两个的默认行为仍要拦：
 * Tab 会把焦点从聊天框挪到任务栏按钮上，之后 Enter 就变成点按钮了。
 */
const PREVENT_IN_INPUT = new Set<string>(['Tab', 'F2'])

/** UI 挡着时仍然放行的键：开关 UI 自己的那几个 */
const UI_ALLOWED = { has: isUiAllowed }

function isEditable(target: unknown): boolean {
  if (target === null || typeof target !== 'object') return false
  const el = target as { tagName?: unknown; isContentEditable?: unknown }
  if (el.isContentEditable === true) return true
  return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA'
}

/**
 * 只做「本帧刚按下」的边沿采样。没有按住型输入了——
 * 移动是右键点地一次性下命令，不需要每帧问「方向键还按着吗」。
 */
export class Keys {
  private held = new Set<string>()
  private pressed = new Set<string>()
  /**
   * UI 挡键闸的持有者。Menu 与 ChatBox 可能同时开着，谁关掉都只能撤掉
   * 自己那一份，不能替另一块 UI 放行游戏键。
   */
  private uiOwners = new Set<string>()
  /** 兼容直接写 uiActive 的调用方：当作一个单独的持有者。 */
  private static readonly LEGACY_UI_OWNER = 'uiActive'

  /**
   * 有 UI 挡在前面（聊天输入 或 菜单）时，除 UI_ALLOWED 那几个外所有游戏按键失效。
   * 聊天与菜单共用这一个闸——不然在菜单里按 D 会喝掉一瓶金创药。
   *
   * 写成存取器而不是裸字段，是因为「变 true」这一刻要做一件事：把此前攒下
   * 还没被 consumePress 取走的边沿丢掉。否则按 D 的那一帧接着打开菜单，
   * 下一帧菜单里的逻辑照旧 consumePress 到那个 D，药就在开菜单那一帧喝掉了。
   */
  get uiActive(): boolean { return this.uiOwners.size > 0 }
  set uiActive(v: boolean) { this.uiGate(Keys.LEGACY_UI_OWNER, v) }

  /**
   * 按持有者开关 UI 挡键闸。只有第一位进入 / 最后一位离开时才做边沿清理，
   * 免得关掉一块 UI 就把另一块 UI 里未消费的边沿也冲掉。
   */
  uiGate(owner: string, active: boolean): void {
    const before = this.uiOwners.size > 0
    if (active) this.uiOwners.add(owner)
    else this.uiOwners.delete(owner)
    const after = this.uiOwners.size > 0
    if (before === after) return
    if (!after) {
      // UI 里按下却没被 consumePress 取走的开关键边沿（例如菜单是被右上角
      // 关闭按钮点掉的，Esc 的边沿没人消费）会留到下一次打开 UI，当场把
      // 新 UI 关掉。关闭这一刻就地丢弃；held 不动，自动重复仍被挡住。
      this.pressed.clear()
      return
    }
    for (const code of [...this.pressed]) {
      if (!UI_ALLOWED.has(code)) this.pressed.delete(code)
    }
  }

  /** attach 时记下来，detach 必须摘在同一个 target 上 */
  private target: EventTarget | null = null

  /** 手势回调随输入监听绑定和卸载，在守卫截断传播前交给场景处理。 */
  constructor(private readonly onGesture?: () => void) {}

  /**
   * 焦点在输入框里就整段让路。这条不是可选的：监听改到捕获阶段之后，
   * window 比 ChatBox 挂在 <input> 上的那个 keydown 更早跑，
   * ChatBox 里的 `e.stopPropagation()` 再也挡不住这里，
   * 不在这儿放行的话聊天框直接打不出字。
   */
  private guard(e: KeyboardEvent): boolean {
    if (isEditable(e.target)) {
      if (PREVENT_IN_INPUT.has(e.code)) e.preventDefault()
      return false
    }
    if (PREVENT.has(e.code)) {
      e.preventDefault()
      // 掐断传播，让挂在更深处或更晚注册的监听器收不到这个键。
      // 对 document_start 就注入的插件无效（它比这里更早），
      // 但对注册得比我们晚的那些有效。游戏本身不依赖 Phaser 的键盘输入，
      // 所以这里掐断不会伤到自己。
      e.stopImmediatePropagation()
    }
    return true
  }

  private onDown = (e: KeyboardEvent): void => {
    if (!e.repeat) this.onGesture?.()
    if (!this.guard(e)) return
    if (!this.held.has(e.code)) {
      if (this.uiActive && !UI_ALLOWED.has(e.code)) {
        // UI 挡着的键也要记「物理按住」。否则在菜单里按住 D，用 Esc 关菜单时
        // 手还没松，浏览器随后的 repeat keydown 会被当成新边沿，当场喝一瓶药。
        this.held.add(e.code)
        return
      }
      this.pressed.add(e.code)
    }
    this.held.add(e.code)
  }

  private onUp = (e: KeyboardEvent): void => {
    // 按下后聊天框可能获焦；即使释放落在输入框上，也不能留下 held 卡住下一次按键。
    this.guard(e)
    this.held.delete(e.code)
  }

  private onBlur = (): void => {
    this.held.clear()
    this.pressed.clear()
  }

  attach(target: EventTarget = window): void {
    if (this.target === target) return
    this.detach()
    this.target = target
    // 捕获阶段：冒泡阶段太晚，默认行为已经开始了
    target.addEventListener('keydown', this.onDown as EventListener, { capture: true })
    target.addEventListener('keyup', this.onUp as EventListener, { capture: true })
    target.addEventListener('blur', this.onBlur)
  }

  detach(): void {
    this.onBlur()
    const target = this.target
    if (!target) return
    target.removeEventListener('keydown', this.onDown as EventListener, { capture: true })
    target.removeEventListener('keyup', this.onUp as EventListener, { capture: true })
    target.removeEventListener('blur', this.onBlur)
    this.target = null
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
