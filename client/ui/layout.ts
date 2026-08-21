/**
 * 布局与缩放的算术。
 *
 * **故意不引用 Phaser、也不引用 shared/**——这样它能被直接单测，
 * 不用起一个渲染上下文。调用方（main.ts / GameScene / UiScene /
 * TouchControls）负责把结果喂给 Phaser。
 *
 * 这里有**两个互相独立的比例**，别混：
 *   - cameraZoomFor  管世界（角色、地图、特效有多大）
 *   - uiScaleFor     管 UI（按钮、HUD 有多大）
 * 按钮该按拇指定大小，不该跟着世界一起缩，所以它们不是同一个数。
 */

export interface Viewport {
  w: number
  h: number
}

/**
 * 参考短边。420 大致是一台「标准」手机竖屏的宽度，
 * 用它做基准是为了让角色在各机型上的物理大小大致恒定。
 */
export const UI_REF_EDGE = 420

const CAMERA_ZOOM_MIN = 0.7
const CAMERA_ZOOM_MAX = 1.1
const UI_SCALE_MIN = 0.85
const UI_SCALE_MAX = 1.4
/** 短边小于这个数就算窄屏：背包不能再右上贴边，会压住普攻按钮 */
const NARROW_EDGE = 500

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v
}

const shortEdge = (v: Viewport): number => Math.min(v.w, v.h)

/**
 * 粗指针即触屏。
 *
 * **不按屏幕宽度判断**：横屏手机的宽度可能超过任何合理阈值，
 * 而桌面浏览器缩小窗口不该切成触屏模式。
 * `?touch=1` 强制开启，给截图脚本与调试用。
 */
export function isTouchDevice(): boolean {
  if (typeof window === 'undefined') return false
  if (new URLSearchParams(window.location.search).get('touch') === '1') return true
  return window.matchMedia?.('(pointer: coarse)').matches === true
}

/**
 * 相机缩放。桌面端恒为 1，触屏端按**短边**定。
 *
 * 按短边而不是长边：横竖屏切换时角色不会突然变大变小。
 *
 * 代价是竖屏横向只看到约 ±210 世界单位，而游侠射程 330 —— 远程招式
 * 打得到画面外。这是算术上不能两全的：世界可视区的高宽比恒为
 * (cssH / Y_SCALE) / cssW，竖屏下就是 3.6，「横向够覆盖 330」与
 * 「纵向别看到整张 2400 的图」不可能同时成立。补偿是「自动索敌只在
 * 可视矩形内选目标」+「出画目标画边缘箭头」，见 spec 第 4.3 节。
 *
 * 好在三种怪的 senseRange 全是 200 < 210，所以不存在「被看不见的怪打」。
 */
export function cameraZoomFor(v: Viewport, touch: boolean): number {
  if (!touch) return 1
  return clamp(shortEdge(v) / UI_REF_EDGE, CAMERA_ZOOM_MIN, CAMERA_ZOOM_MAX)
}

/** UI 的理论缩放，按短边定。实际用的是 effectiveUiScale */
export function uiScaleFor(v: Viewport): number {
  return clamp(shortEdge(v) / UI_REF_EDGE, UI_SCALE_MIN, UI_SCALE_MAX)
}

/**
 * UI 实际使用的比例。**桌面端恒为 1**。
 *
 * 不加这条判断的话：桌面短边 720，720/420 = 1.71 钳到 1.4，
 * 会把桌面 HUD 放大 40%，破坏「桌面端观感零变化」这条约束。
 */
export function effectiveUiScale(v: Viewport, touch: boolean): number {
  return touch ? uiScaleFor(v) : 1
}

/** 窄屏：背包改成居中浮层而不是右上贴边 */
export function isNarrow(v: Viewport): boolean {
  return shortEdge(v) < NARROW_EDGE
}

// 这里刻意**没有** pixelRatio()：phaser@3.90 的画布后备缓冲恒等于 CSS
// 像素尺寸，ScaleManager 从不读 devicePixelRatio，所以没有 DPR 倍增可封顶。
// 详见 client/main.ts 里 scale 配置旁的注释。

export type ButtonId = 'attack' | 'skill' | 'medicine' | 'pickup' | 'chat'

export interface ButtonRect {
  id: ButtonId
  /** 圆心与半径，单位 CSS px。圆形按钮的命中测试就是圆心距 */
  cx: number
  cy: number
  r: number
}

/** 命中框最小半径。Apple HIG 的 44pt 直径下限 */
const MIN_HIT_R = 22
/** 距屏幕边缘的留白，避开刘海与底部横条 */
const EDGE = 16
/** 三档按钮的基准半径（ui = 1 时） */
const R_BIG = 37
const R_MID = 27
const R_SMALL = 22
const GAP_BASE = 10

/**
 * 触屏按钮的位置。**横竖屏同构**：右下一簇主按钮 + 右上两个小图标。
 *
 * 摇杆不在这里 —— 它是**左半屏浮动**的（按下即原点），所以这里所有按钮的
 * 圆心必须留在右半屏，否则摇杆区会被按钮吃掉。这条由单测钉住。
 *
 * 不出「停手」按钮：摇杆松手即停，那个按钮是多余的。
 * 也不出「包」按钮：人物 / 背包 / 技能三页由 index.html 里那条 DOM 任务栏
 * 负责（触屏时它被挪出拇指区，见那边的 media query）。再放一个只到背包页的
 * Phaser 按钮，等于同一件事两个入口，还要跟任务栏抢右下角。
 *
 * 命中测试**不在这里**，在 client/input/Touch.ts；绘制在
 * client/ui/TouchControls.ts。三者共读这一份布局，所以改位置只动这里，
 * 画的和点的不会跑偏。
 */
export function buttonLayout(v: Viewport, ui: number): ButtonRect[] {
  // max 放在缩放之后：小屏上按钮宁可挨在一起，也不能小到点不着
  const r = (base: number): number => Math.max(MIN_HIT_R, Math.round(base * ui))
  const big = r(R_BIG)
  const mid = r(R_MID)
  const small = r(R_SMALL)
  const gap = Math.max(8, Math.round(GAP_BASE * ui))

  // 普攻在最右下（拇指自然落点），拾取贴它左侧，技能在拾取正上，药再往上
  const ax = v.w - EDGE - big
  const ay = v.h - EDGE - big
  const colX = ax - big - gap - mid
  const skillY = ay - big - gap - mid
  const medY = skillY - mid * 2 - gap

  // 右上角一个小图标（聊天）
  const chatX = v.w - EDGE - small
  const iconY = EDGE + small

  return [
    { id: 'attack', cx: ax, cy: ay, r: big },
    { id: 'pickup', cx: colX, cy: ay, r: mid },
    { id: 'skill', cx: colX, cy: skillY, r: mid },
    { id: 'medicine', cx: colX, cy: medY, r: mid },
    { id: 'chat', cx: chatX, cy: iconY, r: small },
  ]
}
