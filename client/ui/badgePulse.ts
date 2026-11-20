/**
 * 菜单页签红点 / 角标的脉冲相位与紧急度：**纯数据**，不碰 DOM / Phaser，可在 node 单测。
 *
 * 为什么要分紧急度：组队邀请要人当场回应，用快脉冲；悬赏够数、背包满、可打造
 * 这些「这一页现在有事」用慢脉冲。余光扫一眼跳得快的是「有人等你」，跳得慢的是
 * 「有空再看」。周期与幅度全是 demo 自创，官方资料站没有动效参数。
 *
 * CSS 侧用 `--pulse-ms` 变量接住 pulsePeriodOf() 的结果，::after 上的无限动画按它走；
 * 本模块的 pulse()/pulseWave() 是同一条曲线的数值定义，供断言与以后想改成 JS 根治留档。
 */

export type BadgeUrgency = 'calm' | 'urgent'

/** demo 自创：慢脉冲 1600ms、快脉冲 700ms */
const PERIOD_CALM_MS = 1600
const PERIOD_URGENT_MS = 700

/** demo 自创：脉冲幅度（scale 上限 +0.14，alpha 从 0.62 起） */
const SCALE_GAIN = 0.14
const ALPHA_BASE = 0.62
const ALPHA_GAIN = 0.38

/** 把时间折成 [0,1) 的相位；周期非正或入参非有限退化为 0。 */
export function pulsePhase(timeMs: number, periodMs: number): number {
  if (!Number.isFinite(timeMs) || !Number.isFinite(periodMs) || periodMs <= 0) return 0
  const p = (timeMs % periodMs) / periodMs
  return p < 0 ? p + 1 : p
}

/** 相位 → 0..1 的平滑往返波（cos 波谷→波峰→波谷），相位先夹到 [0,1]。 */
export function pulseWave(phase: number): number {
  const p = !Number.isFinite(phase) ? 0 : phase <= 0 ? 0 : phase >= 1 ? 1 : phase
  const w = (1 - Math.cos(p * Math.PI * 2)) / 2
  // cos 在端点有浮点误差，夹回 [0,1] 再交调用方
  return w < 0 ? 0 : w > 1 ? 1 : w
}

/** 待办种类 → 紧急度。只有组队邀请是急的，其余（含未知页签）都是缓的。 */
export function badgeUrgency(tab: string): BadgeUrgency {
  return tab === 'party' ? 'urgent' : 'calm'
}

/** 紧急度 → 动画周期（毫秒）。恒为正有限。 */
export function pulsePeriodOf(urgency: BadgeUrgency): number {
  return urgency === 'urgent' ? PERIOD_URGENT_MS : PERIOD_CALM_MS
}

/** 某个时刻红点的缩放与不透明度。非有限时间走相位 0（波谷），不产 NaN。 */
export function badgePulse(timeMs: number, periodMs: number): { scale: number; alpha: number } {
  const w = pulseWave(pulsePhase(timeMs, periodMs))
  return {
    scale: 1 + SCALE_GAIN * w,
    alpha: ALPHA_BASE + ALPHA_GAIN * w,
  }
}
