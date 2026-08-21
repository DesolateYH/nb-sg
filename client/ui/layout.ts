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
