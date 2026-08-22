/**
 * 页面级输入守卫：把浏览器（以及搭在浏览器默认行为上的插件）会抢走的那些
 * 输入信号就地掐掉。
 *
 * **这一层能做到什么、做不到什么，先说清楚：**
 * 插件的 content script 跑在隔离的 JS world，但挂在同一条 DOM 事件路径上，
 * 而且通常在 `document_start` 就注入 —— 比这个文件更早。同一个 target + 同一
 * 阶段按注册顺序触发，所以它先跑；`preventDefault()` 拦不住它，
 * `stopImmediatePropagation()` 只能停掉**还没跑的**监听器，而它的函数引用
 * 页面拿不到、也没法 `removeEventListener`。
 * 所以这里是**削减**不是杜绝：规矩的手势插件（Gesturefy、crxMouse 之类）
 * 会先看 `defaultPrevented` 再决定要不要起手，这一层对它们有效；
 * 不看的那些拦不住，得靠全屏 + Keyboard Lock 或独立浏览器配置。
 *
 * 之所以是页面级而不是塞进 Mouse.ts：`Mouse.attach()` 在 `GameScene.create()`
 * 里才调，而 create() 只在提交入场表单之后发生 —— 入场页整段是不设防的。
 * 而且 Phaser 的 `disableContextMenu()` 只管 canvas。
 */

/** 事件里真正用到的那几个字段。测试因此可以喂普通对象，不需要 jsdom。 */
export interface GuardEvent {
  type: string
  button?: number
  ctrlKey?: boolean
  target?: unknown
  preventDefault(): void
  stopImmediatePropagation(): void
}

/**
 * **`mousedown` / `mouseup` 故意不在这里面。**
 * Phaser 的 `MouseManager.onMouseDown` 第一句就是
 * `if (!event.defaultPrevented && ...)` —— 被 preventDefault 过的鼠标事件它
 * 整个丢掉。而 window 的捕获阶段早于 canvas，所以一旦在这儿拦右键，
 * Phaser 永远收不到 pointerdown，右键点地移动直接失效。
 * 代价是：靠「mousedown 的 defaultPrevented」判断要不要起手的手势插件，
 * 这一层碰不到它们 —— 那部分归全屏 + Keyboard Lock 或独立浏览器配置。
 *
 * 剩下这几个 Phaser 都不依赖（它只监听 mouse* 和 wheel，且游戏没用滚轮），
 * 拦起来不会伤到自己。
 */
export const GUARD_TYPES = [
  'contextmenu',
  'auxclick',
  'dragstart',
  'selectstart',
  'wheel',
] as const

/** 掐断传播是安全的那几类：没有任何游戏代码依赖它们 */
const STOP_TYPES = new Set<string>(['contextmenu', 'dragstart', 'selectstart'])

function isEditable(target: unknown): boolean {
  if (target === null || typeof target !== 'object') return false
  const el = target as { tagName?: unknown; isContentEditable?: unknown }
  if (el.isContentEditable === true) return true
  return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA'
}

function shouldBlock(e: GuardEvent): boolean {
  // 输入框里一律放行：昵称框要能右键粘贴，聊天框要能选字，
  // 而且 window 捕获阶段比 ChatBox 挂在 input 上的 keydown 更早，
  // 在这儿掐断的话聊天框就废了。
  if (isEditable(e.target)) return false
  switch (e.type) {
    // 只拦中键和右键。左键拦了输入框和按钮都会失焦
    case 'auxclick':
      return e.button === 1 || e.button === 2
    // 普通滚轮放行，只掐 ctrl+滚轮（浏览器缩放 / 缩放类插件）
    case 'wheel':
      return e.ctrlKey === true
    default:
      return true
  }
}

export function onGuardedEvent(e: GuardEvent): void {
  if (!shouldBlock(e)) return
  e.preventDefault()
  if (STOP_TYPES.has(e.type)) e.stopImmediatePropagation()
}

export function installInputGuard(target: EventTarget): void {
  for (const type of GUARD_TYPES) {
    target.addEventListener(type, onGuardedEvent as EventListener, {
      // 冒泡阶段太晚：默认行为已经开始了，插件也早就看过这个事件
      capture: true,
      // wheel 默认是 passive 的，不显式关掉 preventDefault 会被浏览器忽略
      passive: false,
    })
  }
}
