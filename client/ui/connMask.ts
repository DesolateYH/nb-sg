import type { ConnState } from '../net/Connection'

/**
 * 断线重连时盖在画面上的那一层遮罩。**一块 DOM 覆盖层**，理由和菜单、
 * 追踪条一样：这上面有要点的按钮，canvas 里点按钮得自己做命中判定。
 *
 * 它同时是「禁用战斗、交易和物品操作」的那一半界面：整块盖满、自己吃掉
 * pointer 事件，所以底下的任务栏、菜单、战场一个都点不动。另一半在
 * GameScene.update 的那道闸（键盘输入不再变成命令）与 Connection.send
 * （不在线的消息一律不发）。三处缺一不可 —— 只挡鼠标的话键盘照样能放招，
 * 只挡键鼠的话菜单里的买卖会在重连的空档上被服务端当成没入场的指令。
 *
 * **半透明**是有意的：方案要求重连期间保持最后画面。全黑的话玩家看不出
 * 自己断线前站在哪、血还剩多少，回来之后要重新找一遍自己。
 */

/** 和 index.html 里 #menu / #taskbar 同一套色号 */
const CSS_ROOT = [
  'position:fixed', 'inset:0', 'z-index:60',
  'display:flex', 'align-items:center', 'justify-content:center',
  // 压暗但不盖死：最后一帧要还看得见
  'background:#080a10a8',
  'backdrop-filter:blur(2px)', '-webkit-backdrop-filter:blur(2px)',
].join(';')
const CSS_BOX = [
  'min-width:260px', 'max-width:min(420px, calc(100vw - 32px))',
  'padding:18px 22px', 'text-align:center',
  'background:#0f1219e8', 'border:1px solid #3a4150', 'border-radius:9px',
  'box-shadow:0 10px 40px #000a, 0 0 0 1px #ffffff0a inset',
].join(';')
const CSS_BTN = [
  'margin:0 5px', 'padding:7px 18px', 'font-size:13px', 'font-family:inherit',
  'cursor:pointer', 'border:1px solid #3a4150', 'border-radius:6px',
  'background:#171b24', 'color:#cbd3e6',
].join(';')

export interface MaskView {
  show: boolean
  title: string
  detail: string
  /** 要不要给手动入口（重试 / 返回入场页） */
  manual: boolean
}

/**
 * 连接状态 → 这一层该长什么样。**纯函数**，好让「哪个状态出遮罩、写什么字」
 * 能被单测钉住，不用起浏览器。
 */
export function maskView(s: ConnState): MaskView {
  if (s.phase === 'stopped') {
    return {
      show: true,
      title: '连接已断开',
      // 服务端给了原因就照抄它的话：'这个角色已经在别处登录了' 比任何
      // 客户端自己编的措辞都准
      // ?? 只挡 null/undefined：空串或纯空白会让遮罩只剩标题、没有原因，
      // 也没有「重试 N 次都没连上」的兜底措辞。
      detail: s.message && s.message.trim() !== ''
        ? s.message
        : `重试 ${s.attempt} 次都没连上`,
      manual: true,
    }
  }
  if (s.phase === 'online') return { show: false, title: '', detail: '', manual: false }
  // 第一次入场时 attempt 还是 0，那会儿画面本来就是空的，盖一层遮罩只会挡住
  // 加载。**但手动重试的一轮不算首次入场** —— 玩家已经见过终止遮罩了，
  // 重连途中遮罩得一直盖着，不能闪没（见 ConnState.resumed）
  if (!s.resumed && s.attempt === 0) return { show: false, title: '', detail: '', manual: false }
  if (s.phase === 'retry') {
    return {
      show: true,
      title: '连接中断，正在重连',
      detail: `第 ${s.attempt} 次，最多 ${s.maxAttempt} 次${s.message ? `　${s.message}` : ''}`,
      manual: false,
    }
  }
  const step = s.phase === 'dial' ? '正在建连'
    : s.phase === 'welcome' ? '已建连，正在入场'
      : '已入场，正在等首帧'
  // 手动重试刚点下去时 attempt 还是 0，那一刻没有「第几次」可报
  return {
    show: true,
    title: '正在接回',
    detail: s.attempt > 0 ? `${step}（第 ${s.attempt} 次）` : step,
    manual: false,
  }
}

export interface ConnMaskHooks {
  /** 点「重试」。只有终止之后才出现 */
  onRetry: () => void
  /** 点「返回入场页」 */
  onBack: () => void
}

export class ConnMask {
  private root: HTMLDivElement
  private titleEl: HTMLDivElement
  private detailEl: HTMLDivElement
  private btns: HTMLDivElement
  /** 上一次写进去的东西，一样就不动 DOM */
  private last = { show: false, title: '', detail: '', manual: false }

  constructor(hooks: ConnMaskHooks) {
    const btn = (label: string, onClick: () => void, id: string): HTMLButtonElement => {
      const b = document.createElement('button')
      b.type = 'button'
      b.id = id
      b.textContent = label
      b.style.cssText = CSS_BTN
      b.addEventListener('click', onClick)
      return b
    }
    this.root = document.createElement('div')
    this.root.id = 'conn-mask'
    this.root.style.cssText = `${CSS_ROOT};display:none`
    const box = document.createElement('div')
    box.style.cssText = CSS_BOX
    this.titleEl = document.createElement('div')
    this.titleEl.id = 'conn-mask-title'
    this.titleEl.style.cssText = 'font-size:16px;color:#e8c86a;margin-bottom:8px'
    this.detailEl = document.createElement('div')
    this.detailEl.id = 'conn-mask-detail'
    this.detailEl.style.cssText = 'font-size:13px;color:#cbd3e6;line-height:1.8'
    const note = document.createElement('div')
    note.id = 'conn-mask-note'
    note.style.cssText = 'font-size:12px;color:#8b90a0;margin-top:6px'
    // 写清楚为什么点不动。不写的话玩家只会以为界面卡死了
    note.textContent = '重连期间不能战斗、交易或使用物品'
    this.btns = document.createElement('div')
    this.btns.style.cssText = 'margin-top:14px;display:none'
    this.btns.append(
      btn('重试', hooks.onRetry, 'conn-retry'),
      btn('返回入场页', hooks.onBack, 'conn-back'),
    )
    box.append(this.titleEl, this.detailEl, note, this.btns)
    this.root.append(box)
    // 右键落在这一层上不该弹浏览器菜单（和 #taskbar / #menu 同一条）
    this.root.addEventListener('contextmenu', (e) => e.preventDefault())
    document.body.append(this.root)
  }

  update(s: ConnState): void {
    const v = maskView(s)
    if (v.show !== this.last.show) {
      this.last.show = v.show
      this.root.style.display = v.show ? 'flex' : 'none'
    }
    if (!v.show) return
    if (v.title !== this.last.title) {
      this.last.title = v.title
      this.titleEl.textContent = v.title
    }
    if (v.detail !== this.last.detail) {
      this.last.detail = v.detail
      this.detailEl.textContent = v.detail
    }
    if (v.manual !== this.last.manual) {
      this.last.manual = v.manual
      this.btns.style.display = v.manual ? 'block' : 'none'
    }
  }

  /** 场景关掉时把 DOM 摘掉。不摘的话重进游戏会摆出第二层 */
  destroy(): void {
    this.root.remove()
  }
}
