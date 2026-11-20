import { maskA11y, maskDecision, type LoadView } from './loadProgress'

/**
 * 入场加载遮罩：一块盖满屏幕的 **DOM 覆盖层**，不是 Phaser 里的东西。
 *
 * 为什么必须是 DOM：`bakeStatic` 是同步重活，Phaser 那一帧在它跑完之前根本
 * 没机会渲染；canvas 上的东西再怎么排也帮不上忙。DOM 层可以在重活开始前由
 * 浏览器先画一帧——main.ts 在提交后用双 rAF 把 `start()` 推后两帧，就是给
 * 这一层留出上屏机会。底色沿用 index.html 里 #join 的径向渐变，从入场表单
 * 切到遮罩不会闪一下黑。
 *
 * 它同时吞掉 pointer 事件：加载期间底下的 canvas / 任务栏一个都点不动。
 * 摘除走 destroy() 直接 remove DOM，不留节点也不留输入拦截。
 */

/** 和 index.html 里 #join / #menu 同一套色号与径向渐变 */
const CSS_ROOT = [
  // 50：高于入场页(10)/任务栏(25)/提示(30)，正常加载时盖满画面；
  // 低于 ConnMask(60)，首连失败时那层的「重试 / 返回入场页」还能盖上来点得到。
  'position:fixed', 'inset:0', 'z-index:50',
  'display:flex', 'align-items:center', 'justify-content:center',
  'background:radial-gradient(120% 90% at 50% 42%, #23283a 0%, #171a24 46%, #0e1016 100%)',
  'box-shadow:inset 0 0 220px 60px #06070ac0',
].join(';')
const CSS_BOX = [
  'width:min(420px, calc(100vw - 40px))', 'padding:26px 28px', 'text-align:center',
  'background:#0f1219e8', 'border:1px solid #3a4150', 'border-radius:12px',
  'box-shadow:0 18px 60px #000a, 0 0 0 1px #ffffff0a inset',
  'font-family:inherit',
].join(';')
const CSS_TITLE = [
  'font-size:22px', 'font-weight:600', 'letter-spacing:0.18em', 'text-indent:0.18em',
  'color:#e8c86a', 'text-shadow:0 2px 10px #00000090', 'margin-bottom:6px',
].join(';')
const CSS_LABEL = [
  'font-size:14px', 'color:#cbd3e6', 'letter-spacing:0.05em', 'margin-bottom:18px',
  'min-height:1.4em',
].join(';')
const CSS_TRACK = [
  'height:8px', 'border-radius:99px', 'background:#1b1f2b', 'overflow:hidden',
  'border:1px solid #343a47',
].join(';')
const CSS_FILL = [
  'height:100%', 'width:0%', 'border-radius:99px',
  'background:linear-gradient(90deg, #8a6a2f, #e8c86a 70%, #f4dd9a)',
].join(';')
/** 宽度动画单独写，偏好减少动效时能整条换成 none（demo 自创时长） */
const BAR_TRANSITION = 'width .18s ease-out'
const CSS_PCT = [
  'margin-top:10px', 'font-size:12px', 'color:#8b90a0', 'letter-spacing:0.1em',
].join(';')

export class LoadMask {
  private root: HTMLDivElement
  private labelEl: HTMLDivElement
  private pctEl: HTMLDivElement
  private fillEl: HTMLDivElement
  private reducedMotion: boolean
  private destroyed = false

  /** reducedMotion 可由调用方显式注入；缺省时读系统偏好（node 单测里没有 window，退化成 false） */
  constructor(reducedMotion?: boolean) {
    this.reducedMotion = reducedMotion ?? (
      typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
    )
    this.root = document.createElement('div')
    this.root.id = 'load-mask'
    this.root.style.cssText = CSS_ROOT
    // ARIA：屏幕阅读器能读出「加载进度」与当前百分比
    this.root.setAttribute('role', 'progressbar')
    this.root.setAttribute('aria-label', '正在加载巴郡东郊')
    this.root.setAttribute('aria-valuemin', '0')
    this.root.setAttribute('aria-valuemax', '100')
    this.root.addEventListener('contextmenu', (e) => e.preventDefault())

    const box = document.createElement('div')
    box.style.cssText = CSS_BOX
    const title = document.createElement('div')
    title.style.cssText = CSS_TITLE
    title.textContent = '巴郡东郊'
    this.labelEl = document.createElement('div')
    this.labelEl.id = 'load-mask-label'
    this.labelEl.style.cssText = CSS_LABEL
    const track = document.createElement('div')
    track.style.cssText = CSS_TRACK
    this.fillEl = document.createElement('div')
    this.fillEl.id = 'load-mask-fill'
    this.fillEl.style.cssText = CSS_FILL
    this.fillEl.style.transition = this.reducedMotion ? 'none' : BAR_TRANSITION
    track.append(this.fillEl)
    this.pctEl = document.createElement('div')
    this.pctEl.id = 'load-mask-percent'
    this.pctEl.style.cssText = CSS_PCT
    box.append(title, this.labelEl, track, this.pctEl)
    this.root.append(box)
    document.body.append(this.root)
  }

  /** 照着纯函数的判据写 DOM；自己不算显隐、不算百分比。 */
  update(view: LoadView): void {
    const d = maskDecision(view)
    const a = maskA11y(view, this.reducedMotion)
    const live = a.live
    if (this.root.getAttribute('aria-live') !== live) {
      this.root.setAttribute('aria-live', live)
    }
    const busy = String(a.busy)
    if (this.root.getAttribute('aria-busy') !== busy) {
      this.root.setAttribute('aria-busy', busy)
    }
    this.fillEl.style.transition = a.animateBar ? BAR_TRANSITION : 'none'
    if (this.labelEl.textContent !== d.label) this.labelEl.textContent = d.label
    if (this.pctEl.textContent !== d.percentText) this.pctEl.textContent = d.percentText
    const width = `${d.barPercent}%`
    if (this.fillEl.style.width !== width) this.fillEl.style.width = width
    const now = String(d.ariaValueNow)
    if (this.root.getAttribute('aria-valuenow') !== now) {
      this.root.setAttribute('aria-valuenow', now)
    }
    // 世界就绪后不再吞输入；遮罩本身还有两帧才被 destroy 摘掉
    this.root.style.pointerEvents = d.visible ? 'auto' : 'none'
  }

  /** 场景关掉 / 世界首帧后整块摘掉，不留在 DOM 里挡输入。重复调用只摘一次。 */
  destroy(): void {
    if (this.destroyed) return
    this.destroyed = true
    this.root.remove()
  }
}
