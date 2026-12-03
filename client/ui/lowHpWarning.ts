/**
 * HUD 低血量警示的**纯函数**，不碰 Phaser / DOM。
 *
 * 为什么需要：血条本身在掉到 30% 时颜色会变，可混战中玩家盯着战场，
 * 余光扫到一条变色的窄条未必读得出来。再叠一层随时间脉动的边缘警示，
 * 血越少越亮，余光也能察觉「快没血了」。脉动只影响透明度，不改布局。
 *
 * ⚠ 阈值（30%）与脉动周期都是 demo 自创，官方没有 HUD 警示。
 */
export interface HpWarning {
  /** 是否进入警示区（血量 ≤ 30%） */
  active: boolean
  /** 该有的警示透明度，0..1；没警示或坏读数为 0 */
  alpha: number
}

/** 低血量的界线（血量 / 上限 ≤ 它即算偏低）。tipLowHp 的提示与此同一条 */
export const LOW_HP_RATIO = 0.3
/** 脉搏周期（毫秒），约 0.9 秒一轮 —— 故意不取 1000，免得 0ms 与 500ms 正好落在同一相位 */
const PERIOD_MS = 900

export function lowHpWarning(hp: number, maxHp: number, timeMs: number): HpWarning {
  if (!Number.isFinite(hp) || !Number.isFinite(maxHp) || maxHp <= 0 || !Number.isFinite(timeMs)) {
    return { active: false, alpha: 0 }
  }
  const ratio = Math.max(0, Math.min(1, hp / maxHp))
  if (ratio > LOW_HP_RATIO) return { active: false, alpha: 0 }
  // 血越少 severity 越大（1 = 空血），基础亮度随它提高
  const severity = Math.max(0, Math.min(1, (LOW_HP_RATIO - ratio) / LOW_HP_RATIO))
  // 正弦脉动 0..1，半周期亮半周期暗；血越少整体越亮
  const wave = (Math.sin((timeMs / PERIOD_MS) * Math.PI * 2) + 1) / 2
  const alpha = Math.max(0, Math.min(1, severity * (0.5 + 0.5 * wave)))
  return { active: true, alpha }
}
