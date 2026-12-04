import { CAST, SKILL_BAR_BOTTOM, TIP_LINE, TIP_LINE_H, type Rect } from './hudLayout'
import { SLOT_H } from '../render/skillBar'
import { NO_INSETS, type Insets } from './safeArea'

/**
 * 悬赏追踪条与引导提示的**排版**。纯数据、不碰 DOM，所以「有没有压在技能栏或
 * 血条上」能直接单测 —— 和 hudLayout.ts、touchLayout.ts 同一条规矩，
 * 判据也直接复用那两处（PANEL / CAST / SKILL_BAR_BOTTOM / touchLayout 的按钮）。
 *
 * 为什么必须算，不能随手写个坐标：屏幕四个角已经全被占了 ——
 * 左上是 HUD 面板与蓄气条、右上是小地图、底部正中是技能栏、右下（触屏下挪到
 * 左上）是 DOM 任务栏、触屏还要再加摇杆与两三行技能按钮。追踪条是**常驻**的，
 * 它压住任何一样都是实打实的功能损失：压住血条看不见自己还剩多少，
 * 压住技能格按下去是追踪条而不是招式。
 *
 * 落位规则一句话：**贴在上方那块东西的下沿，但绝不越过底部控件的上沿。**
 * 上方那块在桌面端是蓄气条，触屏端是任务栏（它被 CSS 挪到了左上，见
 * client/index.html 的 `body.touch #taskbar`）；底部控件在桌面端是技能栏，
 * 触屏端是最高那颗按钮或摇杆。两者冲突时让上方 —— 盖住任务栏只是难看，
 * 盖住技能格是按不出招。
 */

/** 宽度上限。再宽会顶到小地图；窄屏按安全区实际宽度收 */
export const QUEST_W = 288
/** 一行多高。要放得下一颗按钮（26px）并留出上下各 2px */
export const QUEST_ROW_H = 30
/** 上下内缘留白 */
export const QUEST_PAD = 8
/** 离屏幕左缘、以及离上下两块东西的间距 */
export const QUEST_MARGIN = 10

/** 横向内边距上限。窄到放不下时按可用宽度收，见 questInnerPad */
const QUEST_PAD_X = 10

/**
 * 能渲染成一块可用面板的最小宽度：左右各 10px 内边距 + 左右各 1px 边框。
 * 比它窄的 rect 连边框都放不下，收 padding 也救不了 —— 只能整条隐藏，
 * 否则 border-box 根节点仍会越过安全区右缘。
 */
export const QUEST_MIN_RENDER_W = QUEST_PAD_X * 2 + 2

/** rect 宽度够不够画成一块可用面板。不够时调用方应整条隐藏 */
export function questFits(w: number): boolean {
  return w >= QUEST_MIN_RENDER_W
}

/**
 * 追踪条根节点的横向内边距。
 *
 * `place()` 用 border-box，并且左右各有 1px 边框；固定 10px 横向内边距会让
 * 根节点至少 22px 宽 —— 安全区极窄时算出来的 rect 只有 4px，根节点自己就
 * 撑破右缘，`overflow:hidden` 也救不了（它只裁子内容，裁不了自己的 padding
 * 与边框）。所以先扣掉左右边框 2px，剩下的每边能分多少分多少。
 *
 * 正常宽度（>= 22px）恒为 10px，桌面与手机的排版一个像素都不变。
 */
export function questInnerPad(w: number): number {
  if (!Number.isFinite(w)) return 0
  return Math.max(0, Math.min(QUEST_PAD_X, Math.floor((w - 2) / 2)))
}

/**
 * 追踪条「收起 / 展开」按钮的状态。**纯函数**，把「写什么、要不要显示」
 * 一次算清。旧代码的展开分支只在有追踪时写回「收起」，于是「只有引导、
 * 没有悬赏」时展开，按钮会一直停在「展开」—— 点了其实是在收起。
 */
export interface FoldState {
  label: string
  visible: boolean
}

export function questFoldState(folded: boolean, hasGuide: boolean, hasTrack: boolean): FoldState {
  if (!hasGuide && !hasTrack) return { label: '收起', visible: false }
  return { label: folded ? '展开' : '收起', visible: true }
}

export interface QuestRectArgs {
  viewW: number
  viewH: number
  insets: Insets
  /**
   * 上方那块东西的下沿。桌面端给蓄气条底边（见 defaultBlockedTop），
   * 触屏端给 DOM 任务栏的底边 —— 它会换行，行数只有浏览器算得出来，
   * 所以由调用方量出来传进来，这里不猜。
   */
  blockedTop: number
  /**
   * 触屏控件占掉的屏幕底部高度（GameScene 的 bottomUsed）。
   * **桌面端给 null**：那时底下只有技能栏，位置由 SKILL_BAR_BOTTOM 算得出来。
   */
  bottomUsed: number | null
  /** 几行。1 = 收起 */
  rows: number
}

/**
 * 桌面端的上沿：蓄气条底边与新手小贴士那一行底边中靠下的那个。追踪条接在它下面，
 * 和血条、经验条同一列读下来。贴士行在蓄气条下面一截，只取蓄气条会压住贴士的下半截。
 */
export function defaultBlockedTop(insets: Insets = NO_INSETS): number {
  return insets.top + Math.max(CAST.y + CAST.h, TIP_LINE.y + TIP_LINE_H)
}

/** 底部控件的上沿。触屏按量出来的那一块算，桌面按技能栏算 */
export function controlsTopOf(a: {
  viewH: number; insets: Insets; bottomUsed: number | null
}): number {
  return a.bottomUsed === null
    ? a.viewH - a.insets.bottom - SKILL_BAR_BOTTOM - SLOT_H
    : a.viewH - a.bottomUsed
}

export function questRect(a: QuestRectArgs): Rect {
  const insets = a.insets && typeof a.insets === 'object' ? a.insets : NO_INSETS
  const top = Number.isFinite(insets.top) ? insets.top : 0
  const right = Number.isFinite(insets.right) ? insets.right : 0
  const bottom = Number.isFinite(insets.bottom) ? insets.bottom : 0
  const left = Number.isFinite(insets.left) ? insets.left : 0
  const viewW = Number.isFinite(a.viewW) ? a.viewW : 0
  const viewH = Number.isFinite(a.viewH) ? a.viewH : 0
  const blockedTop = Number.isFinite(a.blockedTop) ? a.blockedTop : 0
  const bottomUsed = Number.isFinite(a.bottomUsed as number) ? a.bottomUsed : null
  const rows = Number.isFinite(a.rows) && a.rows > 0 ? Math.floor(a.rows) : 1
  const safeW = viewW - left - right
  const w = Math.max(1, Math.min(QUEST_W, safeW - QUEST_MARGIN * 2))
  const h = Math.max(1, rows) * QUEST_ROW_H + QUEST_PAD * 2
  const controlsTop = controlsTopOf({ viewH, insets: { top, right, bottom, left }, bottomUsed })
  // 上限（不压底部控件）必须最后夹：先 max 安全区上沿再 min 的话，外层那个
  // max 会把内层按控件算出的上限重新推下去，窗口矮、顶部安全区又高时
  // 任务栏直接盖在触控技能键上。空间充足时两条路算出的值一样。
  const y = Math.min(
    Math.max(top + QUEST_MARGIN, blockedTop + QUEST_MARGIN),
    controlsTop - QUEST_MARGIN - h,
  )
  return {
    x: left + QUEST_MARGIN,
    y,
    w,
    h,
  }
}
