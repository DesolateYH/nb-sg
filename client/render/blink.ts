/**
 * 眨眼。纯函数，可单测。
 *
 * 为什么值得单独一个文件：**「活着」这件事在俯视角下几乎只能靠眼睛表达。**
 * 怪的身体已经有游动、迈步、呼吸起伏，但那些都是位移；一只一直圆睁着眼的
 * 动物看久了是标本。眨眼是最便宜的一笔生气。
 *
 * 蛇不用这个——**蛇没有眼睑**，它的眼睛永远睁着。这不是省事，是形制：
 * 竹叶青画成会眨眼的反而错了。
 */

/** 一次眨眼占整个周期的比例。0.045 在 3 秒周期下是 135ms，和真实眨眼相当 */
const BLINK_FRACTION = 0.045

/**
 * t 秒时眼睛的开合度，0（全闭）..1（全开）。
 *
 * 绝大部分时间返回 1，只在周期开头那一小段快速合上再张开。
 * period 由 seed 决定，所以一屏几只怪不会同步眨眼（同步眨眼一眼就看出是程序）。
 */
export function blinkOpen(t: number, seed: number): number {
  // 非有限 seed/t 会让取模得 NaN，period/ph 全 NaN，开合度也变 NaN（眼睛画不出来）。
  // 退化成 seed=0、t=0：周期与相位仍确定，只是这只怪落在固定相位上。
  const s = Number.isFinite(seed) ? seed : 0
  const tt = Number.isFinite(t) ? t : 0
  // 周期 2.6~5.2 秒。用 seed 的小数位取，整数 seed 也能散开
  const period = 2.6 + ((Math.abs(s) * 0.618034) % 1) * 2.6
  // 相位也按 seed 错开，否则所有怪在 t=0 一起眨
  const off = ((Math.abs(s) * 0.381966) % 1) * period
  let ph = ((tt + off) / period) % 1
  if (ph < 0) ph += 1
  if (ph > BLINK_FRACTION) return 1
  // 三角波：1 → 0 → 1
  return Math.abs((ph / BLINK_FRACTION) * 2 - 1)
}

/**
 * 呼吸起伏，-1..1。
 *
 * 和 blinkOpen 一样按 seed 错开相位。躯干的纵向缩放、鼻息的幅度都用它。
 * 频率固定 0.42Hz（约 25 次/分钟），比人快一点，符合小型动物。
 */
export function breathe(t: number, seed: number): number {
  // 与 blinkOpen 同源的守门：非有限 t/seed 会让 sin 的参数变 NaN，
  // 起伏变 NaN 后躯干缩放整层画不出来。按 0 退化成固定相位。
  const s = Number.isFinite(seed) ? seed : 0
  const tt = Number.isFinite(t) ? t : 0
  const off = ((Math.abs(s) * 0.7548777) % 1) * Math.PI * 2
  return Math.sin(tt * 0.42 * Math.PI * 2 + off)
}
