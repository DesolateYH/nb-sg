/**
 * 导航读数：**纯函数**，不碰 Phaser / DOM，可以在 node 里直接单测。
 *
 * 三样都是「找路时一眼要读」的东西：目标在哪个方向、还有多少步、约几秒到。
 * 坛子里既有 bearingFromVillage（按中心村报方位）和 distanceText/banner 里的
 * 秒数，但那是给全屏地图脚注用的静态读数；这块面向**移动中**的 HUD：目标点
 * 每帧都在变，读数必须跟着玩家自己的朝向系走，所以单独放在一处。
 *
 * ⚠ 文案与阈值全部为 **demo 自创**：官方从不公布方位提示、步数换算或 ETA。
 * 单位「步」= 1 世界坐标单位（见 shared/constants 的 MAP_W），不是任何
 * 《QQ三国》里的官方距离单位。
 */

/** 八方向，下标 0 = 东（atan2=0），顺时针每 45° 一格 */
const DIRS = ['东', '东南', '南', '西南', '西', '西北', '北', '东北'] as const
/** 小于这个位移当作「没方向」，避免在目标点附近因为几像素的抖动乱跳字 */
const BEARING_EPS = 0.5

/**
 * 世界位移 (dx, dy) → 八方位中文词。
 *
 * 俯视角里世界 y 向下就是南（和 render/project.ts 的投影同一套：y 增大往下），
 * 所以 dy < 0 是北。非有限输入、几乎不动都返回空串 —— 混战时读一个乱跳的
 * 方位比不读更糟，调用方据此把那一行藏起来。
 */
export function bearingLabel(dx: number, dy: number): string {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return ''
  if (Math.abs(dx) < BEARING_EPS && Math.abs(dy) < BEARING_EPS) return ''
  const ang = Math.atan2(dy, dx)
  const sector = Math.round(ang / (Math.PI / 4))
  return DIRS[((sector % 8) + 8) % 8]
}

/**
 * 世界距离 → 「X 步」。四舍五入成整数，负 / 非有限读数返回空串。
 * demo 自创：1 世界单位 = 1 步。
 */
export function distanceLabel(d: number): string {
  if (!Number.isFinite(d) || d < 0) return ''
  return `${Math.round(d)} 步`
}

/**
 * 距离 + 速度 → 「约 N 秒」。按 `ceil(d / speed)` 向上取整，宁可报晚到也不报早到。
 * 零速 / 负速 / 坏输入返回空串 —— 除以 0 会得到 Infinity，画在 HUD 上是一串乱码。
 * demo 自创：速度单位是世界单位/秒（剑侍 220，见 shared/classes）。
 */
export function etaText(d: number, speed: number): string {
  if (!Number.isFinite(d) || d < 0 || !Number.isFinite(speed) || speed <= 0) return ''
  // 两个输入各自有限，但 d/speed 可能溢出成 Infinity（1e308 / 1e-308）——
  // 不拦这一道就会把「约 Infinity 秒」画进 HUD，正是这行注释要防的乱码
  const secs = d / speed
  if (!Number.isFinite(secs)) return ''
  return `约 ${Math.ceil(secs)} 秒`
}
