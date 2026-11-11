import type Phaser from 'phaser'
import { mix, shade } from './light'

/**
 * 血条。
 *
 * 上一版是「一块半透明黑底 + 一条纯色填充」，高 4px。问题不在于简陋，
 * 在于它**没有把这一条能承载的信息用掉**：
 *
 *   1. 颜色只有两档（>30% 绿、否则红）。中间没有过渡，一个 31% 血的目标
 *      和满血的目标看起来一样安全，掉到 29% 那一帧突然变红。
 *   2. **没有掉血反馈**。伤害飘字在头上飞，血条却是瞬间跳到新长度的——
 *      玩家看不出「刚刚掉了多少」。这是战斗手感里最便宜的一笔。
 *   3. 没有边框。压在草地、砂地、别人的血条上时边界糊在一起。
 *
 * 这一版：外描边 + 深底 + 三档渐变的填充 + 顶部一道高光 + **残影**。
 * 残影是一条比当前血量长的浅色条，按固定速率退回去，退的那一段就是刚掉的血。
 */

/** 血条高度。5 而不是 4：要塞进描边、填充、高光三层 */
export const BAR_H = 5

/**
 * 残影退回的速率，「比例/秒」。
 *
 * 0.9 意味着掉光满血的残影要 1.1 秒退完。太快看不见，太慢会让连续受击时
 * 残影一直挂在那儿，读不出单次伤害。
 */
export const DRAIN_PER_S = 0.9

const GREEN = 0x5ad46a
const AMBER = 0xe8c05a
const RED = 0xe05252
/** 残影色：偏白的暖色，和三档血色都拉得开 */
const GHOST = 0xffd9c0

/**
 * 血量比例 → 填充色。三档：绿 → 琥珀 → 红。
 *
 * 折点取 0.55 与 0.25。不是等分——玩家对「快死了」的敏感度远高于
 * 「掉了一点」，所以红那一段要占得窄、来得晚。
 */
export function hpColor(ratio: number): number {
  const r = Math.min(1, Math.max(0, ratio))
  if (r >= 0.55) return GREEN
  if (r >= 0.25) return mix(AMBER, GREEN, (r - 0.25) / 0.3)
  return mix(RED, AMBER, r / 0.25)
}

/**
 * 残影这一帧该退到哪。
 *
 * - 掉血（ratio < lag）：按固定速率退，退到当前血量为止
 * - 回血（ratio > lag）：**立刻跟上**。回血不需要残影，慢慢涨反而像是在掉血
 * - 首帧（lag 是 NaN / undefined）：直接取 ratio，不然新出现的目标会从
 *   满血"掉"到当前血量，看起来像刚被打了一下
 */
export function stepLag(lag: number, ratio: number, dtMs: number): number {
  // 存量残影也夹在 0..1：坏掉的 lag（如 2）不夹的话，残影条会比血条宽。
  const l = Number.isFinite(lag) ? Math.min(1, Math.max(0, lag)) : NaN
  // ratio 坏读数（NaN/Infinity）判不出涨跌，残影不动 —— 把 NaN 存下去会
  // 污染之后每一帧（Math.max(0, NaN) 是 NaN）。
  const r = Number.isFinite(ratio) ? Math.min(1, Math.max(0, ratio)) : NaN
  // 首帧（lag 坏）：直接取当前血量，ratio 也坏时按空处理。
  if (Number.isNaN(l)) return Number.isNaN(r) ? 0 : r
  if (Number.isNaN(r)) return l
  if (r >= l) return r
  // dt 坏读数：负数会让残影退负到 1 以上（比血条还宽），NaN 会算出 NaN。
  // +Infinity 按长帧处理 —— 马上退到当前血量。
  const dt = Number.isFinite(dtMs) ? Math.max(0, dtMs) : (dtMs > 0 ? Infinity : 0)
  return Math.max(r, l - (DRAIN_PER_S * dt) / 1000)
}

/**
 * 画一条血条。x 是**中心**（身体 origin 是 0.5），y 是条的上沿。
 *
 * 宽度与残影都存在 Graphics 的 data 上——一条血条一块 Graphics，
 * 状态跟着它走，调用方不用为此多一个字段。
 */
export function drawHpBar(
  g: Phaser.GameObjects.Graphics, x: number, y: number,
  ratio: number, dtMs = 16,
): void {
  const w = g.getData('w') as number
  const r = Math.min(1, Math.max(0, ratio))
  const lag = stepLag(g.getData('lag') as number, r, dtMs)
  g.setData('lag', lag)

  const left = x - w / 2
  g.clear()
  // 描边：比条本身各方向大 1px 的深色框。**必须有**，不然压在浅色地面上
  // 或压在别人的血条上时边界糊掉
  g.fillStyle(0x0a0d13, 0.85)
  g.fillRect(left - 1, y - 1, w + 2, BAR_H + 2)
  // 底：空掉的那一段。比描边浅一点，读作「这里本来有血」
  g.fillStyle(0x2a2f3a, 0.9)
  g.fillRect(left, y, w, BAR_H)

  // 残影：先画，让实际血量压在它上面。露出来的那一段就是刚掉的血
  if (lag > r) {
    g.fillStyle(GHOST, 0.75)
    g.fillRect(left, y, w * lag, BAR_H)
  }

  // 填充 + 顶部高光。高光让这一条有厚度，不是一块平的色
  const c = hpColor(r)
  const fw = w * r
  if (fw > 0) {
    g.fillStyle(shade(c, 0.78), 1)
    g.fillRect(left, y, fw, BAR_H)
    g.fillStyle(c, 1)
    g.fillRect(left, y, fw, BAR_H - 2)
    g.fillStyle(mix(c, 0xffffff, 0.45), 0.8)
    g.fillRect(left, y, fw, 1)
  }
}
