import {
  QUEST_PAD, QUEST_ROW_H, defaultBlockedTop, questFits, questFoldState,
  questInnerPad, questRect,
} from './questBarLayout'
import type { Rect } from './hudLayout'
import type { Insets } from './safeArea'
import type { TrackView } from './targetSpots'

/**
 * 悬赏追踪条 + 新手提示。**一块 DOM 覆盖层**，不是 Phaser 对象。
 *
 * 为什么是 DOM：这一块上有三颗要**点**的按钮（查看位置 / 跳过 / 收起），而
 * canvas 里点按钮得自己做命中判定，而且会和 Touch 的分区撞车 —— 触屏下屏幕
 * 右半是「战场轻点」（点地就走）、左半是摇杆，追踪条画在 canvas 上的话，
 * 点「查看位置」的同时角色会朝那儿走一步。DOM 元素自己吃掉 pointer 事件，
 * canvas 收不到，这个问题根本不存在。菜单与任务栏当初也是为此走 DOM。
 *
 * 只有按钮吃事件：容器是 `pointer-events: none`，所以那一小块背景之外的地方
 * 照样能右键点地移动 —— 常驻的 UI 不该把一块战场变成点不动的死区。
 *
 * 排版在 questBarLayout.ts（纯数据、可单测「有没有压住技能栏与血条」），
 * 文案在 targetSpots.ts 与 guide.ts。这里只有「怎么摆、怎么写进 DOM」。
 */

/** 面板配色。和 index.html 里 #menu / #taskbar 同一套色号 */
const CSS_PANEL = 'background:#0f1219e8;border:1px solid #3a4150;border-radius:8px'
const CSS_BTN = [
  'padding:3px 9px', 'font-size:11px', 'font-family:inherit', 'cursor:pointer',
  'border:1px solid #2a2e38', 'border-radius:4px', 'background:#171b24',
  'color:#cbd3e6', 'pointer-events:auto', 'white-space:nowrap',
].join(';')

export interface QuestBarHooks {
  /** 点「查看位置」。GameScene 接过去开全屏地图 */
  onSpots: () => void
  onSkip: () => void
  /** 设置页那一行「重看」 */
  onReplay: () => void
}

export interface QuestBarView {
  /** 引导那一句（含「引导 2/5」）。null = 不显示引导 */
  guide: string | null
  /** 悬赏追踪。null = 手上没有悬赏 */
  track: TrackView | null
  /** 设置页那一行右边的状态字：「已跳过」「第 2/5 条」「已走完」 */
  guideState: string
  viewW: number
  viewH: number
  insets: Insets
  /** 触屏控件占掉的屏幕底部高度；桌面端 null。见 GameScene 的 bottomUsed */
  bottomUsed: number | null
  touch: boolean
}

export class QuestBar {
  private root: HTMLDivElement
  private guideRow: HTMLDivElement
  private guideText: HTMLSpanElement
  private trackRow: HTMLDivElement
  private trackText: HTMLSpanElement
  private spotsBtn: HTMLButtonElement
  private foldBtn: HTMLButtonElement
  /** 设置页里补挂的那一行 */
  private replayRow: HTMLDivElement
  private replayState: HTMLSpanElement

  /**
   * 收起状态。**只放在内存里**，不进偏好：它是「这会儿别挡着我」，
   * 不是「我不想要这个功能」——下一次进游戏该重新展开。
   */
  private folded = false
  /** 上一帧写进去的东西，一样就不再动 DOM（每帧 setText 会白花一次重排） */
  private last = { css: '', guide: '', track: '', action: '', fold: '' }
  /**
   * 量出来的任务栏底边，按「视口 + 触屏」缓存。
   * `getBoundingClientRect()` 会强制一次重排，每帧量一次不值得 ——
   * 任务栏只在**换行数变了**的时候变高，而那只取决于可用宽度。
   */
  private measured = { key: '', bottom: 0 }

  constructor(hooks: QuestBarHooks) {
    const row = (): HTMLDivElement => {
      const d = document.createElement('div')
      d.style.cssText = `display:flex;align-items:center;gap:6px;height:${QUEST_ROW_H}px`
      return d
    }
    const text = (): HTMLSpanElement => {
      const s = document.createElement('span')
      // nowrap + 省略号：文案再长也只占一行，排版算出来的高度才是真的。
      // 折行的话面板会自己长高，「不压技能栏」那条断言就成了空话
      s.style.cssText = 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;'
        + 'white-space:nowrap;font-size:12px;color:#cbd3e6'
      return s
    }
    const btn = (label: string, onClick: () => void): HTMLButtonElement => {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.style.cssText = CSS_BTN
      b.addEventListener('click', onClick)
      return b
    }

    this.root = document.createElement('div')
    this.root.id = 'quest'
    this.guideRow = row()
    this.guideText = text()
    this.trackRow = row()
    this.trackText = text()
    this.spotsBtn = btn('查看位置', hooks.onSpots)
    this.spotsBtn.id = 'quest-spots'
    this.foldBtn = btn('收起', () => {
      this.folded = !this.folded
      // 收 / 展之后立刻按新行数重排，不等下一帧 —— 下一帧才动的话，
      // 按钮会在原位停留一帧，看起来像没反应
      this.last.css = ''
    })
    this.foldBtn.id = 'quest-fold'
    const skip = btn('跳过', hooks.onSkip)
    skip.id = 'quest-skip'

    this.guideRow.id = 'quest-guide'
    this.guideRow.append(this.guideText, skip)
    this.trackRow.id = 'quest-track'
    this.trackRow.append(this.trackText, this.spotsBtn, this.foldBtn)
    this.root.append(this.guideRow, this.trackRow)
    // 右键落在这一块上不该弹浏览器菜单（和 #taskbar / #menu 同一条）
    this.root.addEventListener('contextmenu', (e) => e.preventDefault())
    document.body.append(this.root)

    // 设置页那一行。类名全用菜单自己的（row / k / v / d / mini），
    // 这样它的样式就是设置页里其余几行的样式，不用再写一套
    this.replayRow = document.createElement('div')
    this.replayRow.className = 'row'
    this.replayRow.id = 'quest-replay-row'
    const k = document.createElement('span')
    k.className = 'k'
    k.textContent = '新手引导'
    this.replayState = document.createElement('span')
    this.replayState.className = 'v'
    const d = document.createElement('span')
    d.className = 'd'
    const replay = document.createElement('button')
    replay.type = 'button'
    replay.className = 'mini'
    replay.id = 'quest-replay'
    replay.textContent = '重看'
    replay.addEventListener('click', hooks.onReplay)
    d.append(replay, document.createTextNode('　跳过之后也能从这里再走一遍'))
    this.replayRow.append(k, this.replayState, d)
    this.hide()
  }

  private hide(): void {
    this.root.style.display = 'none'
    // **必须一起把缓存清掉。** 不清的话下一次要显示时 place() 会发现 css 串
    // 和上次一模一样、直接跳过写入，于是 display 永远停在 none —— 追踪条再也
    // 不出来了（交完一张悬赏再接一张就会撞上）
    this.last.css = ''
  }

  /**
   * 任务栏的底边。触屏下 CSS 把它挪到了左上（`body.touch #taskbar`），
   * 十一颗按钮在窄屏上要换两三行，行数只有浏览器算得出来 —— 所以量，不猜。
   */
  private taskbarBottom(v: QuestBarView): number {
    const bar = document.getElementById('taskbar') as HTMLDivElement | null
    // 菜单开合会切 taskbar.hidden，底边随之在「默认高度」与实测高度之间跳，
    // 而视口尺寸没变。key 必须带上这个状态，否则整段菜单开合期间一直复用旧值。
    const key = `${v.viewW}x${v.viewH}:${bar?.hidden === true ? 'hidden' : 'shown'}`
    if (this.measured.key === key) return this.measured.bottom
    const bottom = bar === null || bar.hidden
      ? defaultBlockedTop(v.insets)
      : bar.getBoundingClientRect().bottom
    this.measured = { key, bottom }
    return bottom
  }

  update(v: QuestBarView): void {
    // **放在提前返回之前。** 跳过引导之后这一块整条不显示，而那正是最需要
    // 设置页里有一行「重看」的时候
    this.syncSettingsRow(v.guideState)
    if (v.guide === null && v.track === null) {
      this.hide()
      return
    }
    // 收起按钮的字一次算清：只有引导、没有悬赏时展开分支也得写「收起」
    const fold = questFoldState(this.folded, v.guide !== null, v.track !== null)
    this.setFold(fold.label)
    this.foldBtn.style.display = fold.visible ? 'inline-block' : 'none'
    const rows = this.folded ? 1 : (v.guide === null ? 0 : 1) + (v.track === null ? 0 : 1)
    const rect = questRect({
      viewW: v.viewW,
      viewH: v.viewH,
      insets: v.insets,
      blockedTop: v.touch ? this.taskbarBottom(v) : defaultBlockedTop(v.insets),
      bottomUsed: v.bottomUsed,
      rows,
    })
    this.place(rect)

    if (this.folded) {
      // 收起时只剩一行，而那一行**必须能独立读懂**：既要说清是哪张悬赏，
      // 也要给出「怎么展开」。所以摆的是追踪那一行，文案退化成一句话
      this.guideRow.style.display = 'none'
      this.trackRow.style.display = 'flex'
      this.spotsBtn.style.display = 'none'
      this.set('track', this.trackText, v.track
        ? `${v.track.title}　${v.track.progress}`
        : (v.guide ?? ''))
      return
    }
    this.guideRow.style.display = v.guide === null ? 'none' : 'flex'
    if (v.guide !== null) this.set('guide', this.guideText, v.guide)
    this.trackRow.style.display = v.track === null ? 'none' : 'flex'
    if (v.track !== null) {
      this.set('track', this.trackText, `${v.track.title}　${v.track.progress}`)
      this.spotsBtn.style.display = 'inline-block'
      if (this.last.action !== v.track.action) {
        this.last.action = v.track.action
        this.spotsBtn.textContent = v.track.action
      }
    }
  }

  private setFold(label: string): void {
    if (this.last.fold === label) return
    this.last.fold = label
    this.foldBtn.textContent = label
  }

  private set(slot: 'guide' | 'track', el: HTMLSpanElement, s: string): void {
    if (this.last[slot] === s) return
    this.last[slot] = s
    el.textContent = s
  }

  private place(r: Rect): void {
    // 1~21px 连左右边框都放不下，怎么收 padding 都会越过安全区右缘；
    // 这时整条隐藏。hide() 会清掉 CSS 缓存，窗口变宽后下一帧自然重新出现。
    if (!questFits(r.w)) {
      this.hide()
      return
    }
    // overflow:hidden：极窄屏下按钮是固定宽度，行内空间不够时会画出 rect
    // 的右缘。排版已经把 rect 收进安全区，再让 DOM 自己裁掉溢出。
    // 横向 padding 跟着实际宽度收：border-box 下固定 10px 会让根节点
    // 最窄也有 22px，rect 只有 4px 时根节点自己就撑破安全区。
    const padX = questInnerPad(r.w)
    const css = [
      'position:fixed', 'z-index:24', 'pointer-events:none',
      `left:${Math.round(r.x)}px`, `top:${Math.round(r.y)}px`,
      `width:${Math.round(r.w)}px`, `height:${Math.round(r.h)}px`,
      `padding:${QUEST_PAD}px ${padX}px`, 'box-sizing:border-box',
      'display:block', 'overflow:hidden', CSS_PANEL,
    ].join(';')
    if (this.last.css === css) return
    this.last.css = css
    this.root.style.cssText = css
  }

  /**
   * 设置页里那一行「重看引导」。
   *
   * ⚠ 这一行是**补挂进菜单的 DOM 里**的，不是设置页自己画的：设置页在
   * client/ui/Menu.ts 的 renderSys()，本轮不动那个文件（下一轮统一改它）。
   * Menu 每次 render 整块重写 innerHTML，所以每帧补挂一次 —— append 移动的是
   * 同一个节点，按钮上的监听不会丢，而重写之后它的 parentElement 变成 null，
   * 正好是「要不要补挂」的判据。下一轮把这一行搬进 renderSys 之后，
   * 这个方法可以整段删掉。
   */
  private syncSettingsRow(state: string): void {
    const menu = document.getElementById('menu') as HTMLDivElement | null
    if (menu === null || menu.hidden) return
    if (menu.querySelector('[data-tab="sys"]')?.getAttribute('aria-selected') !== 'true') return
    const body = document.getElementById('menu-body')
    if (body === null) return
    if (this.replayState.textContent !== state) this.replayState.textContent = state
    if (this.replayRow.parentElement !== body) body.append(this.replayRow)
  }

  /** 场景关掉时把 DOM 摘掉。不摘的话重进游戏会摆出第二条追踪条 */
  destroy(): void {
    this.root.remove()
    this.replayRow.remove()
  }
}
