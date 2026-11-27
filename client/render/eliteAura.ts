import type Phaser from 'phaser'
import { Y_SCALE, screenY } from './project'

/**
 * 守关精英的**存在感**。
 *
 * 重击那一轮之后精英打起来终于不一样了，但**站在那儿不动的时候仍然认不出**：
 * 它比普通怪大一圈、名字前面有两个字，而那两个字在混战里和别的名字一样
 * 是一行小字。玩家读到「这只不好惹」的时刻应该在**看见它**的那一刻，
 * 不是在挨了第一记重击之后。
 *
 * 一圈贴地的暗红环 + 几点往上飘的火星。用的是与状态光环同一套办法
 * （纯函数算点、共用一块常驻 Graphics），所以同屏十几只精英也不新建对象。
 *
 * **色号刻意和状态光环拉开**：状态用的是各自目录里的色（毒绿、追魂紫……），
 * 精英这一圈是暗红 —— 那是这套画面里唯一表示「威胁」的颜色（重击预警圈
 * 用的也是它），两者读作同一件事。
 */

/** 环的半径。比怪的碰撞半径（18）大一圈，又不至于圈到旁边那只 */
const RING_R = 30
/** 几点火星 */
const EMBERS = 5

/** 暗红。与重击预警圈同一族 —— 那是这套画面里「威胁」的颜色 */
const ELITE_RED = 0xd94f4f
const ELITE_DARK = 0x8a2f2f

export interface Ember {
  dx: number
  dy: number
  r: number
  alpha: number
}

/** 确定式伪随机，和 statusAura / castCharge 同一套 */
function hash(i: number): number {
  const s = Math.sin(i * 91.7 + 23.4) * 43758.5453
  return s - Math.floor(s)
}

/**
 * 往上飘的火星。**纯函数**：同一个 (timeMs, seed) 永远给同一组点，
 * 所以每只精英的火星各自错开相位，而同一只在两台机器上长得一样。
 */
export function eliteEmbers(timeMs: number, seed = 0): Ember[] {
  // 坏时钟（断线/回放/未初始化的 time.now）会把相位算成 NaN，进而让 dy/alpha
  // 全部变 NaN —— Phaser 静默画不出火星，精英又变回一只普通怪。按相位 0 处理。
  const clock = Number.isFinite(timeMs) ? timeMs : 0
  const out: Ember[] = []
  for (let i = 0; i < EMBERS; i++) {
    const h = hash(i + 1 + seed * 7)
    // 一个周期 1.4 秒，从脚边升到头顶
    const t = ((clock / 1400) + h) % 1
    out.push({
      dx: (h - 0.5) * 30,
      dy: -4 - t * 52,
      r: 1.6 + h * 1.6,
      alpha: (1 - t) * 0.85,
    })
  }
  return out
}

/**
 * 画一只精英的光环。**调用方负责 clear**（同一块 Graphics 装下一屏所有实体，
 * 和 drawStatusAura 共用那一块）。
 *
 * x / y 是世界坐标的圆心。
 */
export function drawEliteAura(
  g: Phaser.GameObjects.Graphics,
  x: number, y: number, timeMs: number, seed = 0,
): void {
  const sy = screenY(y)
  const pulse = 0.5 + 0.5 * Math.sin(timeMs / 300 + seed)

  // 贴地两道环：外圈粗而淡、内圈细而实。一道环读作「选中了」，
  // 两道才读作「这东西自己在发威」
  g.lineStyle(3, ELITE_DARK, 0.25 + 0.2 * pulse)
  g.strokeEllipse(x, sy, RING_R * 2.3, RING_R * 2.3 * Y_SCALE)
  g.lineStyle(1.5, ELITE_RED, 0.5 + 0.3 * pulse)
  g.strokeEllipse(x, sy, RING_R * 2, RING_R * 2 * Y_SCALE)

  for (const e of eliteEmbers(timeMs, seed)) {
    if (e.alpha <= 0.02) continue
    g.fillStyle(ELITE_RED, e.alpha)
    g.fillCircle(x + e.dx, sy + e.dy, e.r)
  }
}
