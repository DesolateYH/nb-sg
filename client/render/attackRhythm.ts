/**
 * 普攻挥击的节奏相位。**纯数据函数**，不碰 Phaser / 时钟。
 *
 * 为什么要有这一层：服务端只给 `anim === 'attack'` 这个布尔状态，挥到哪儿、
 * 什么时候能接下一招都是客户端自己算的。原先这份节奏散在 ActorAnim 的
 * 起手常数与 HUD 的冷却读数里，谁也没法单独断言「收招可取消」这件事。
 * 抽成纯函数后，绘制层从 CD 剩余时间现算相位，「画什么」可测，
 * 「怎么画」仍交给 Phaser。
 *
 * 所有分段比例都是 **demo 自创的手感参数**（官方不公布攻速曲线）：
 * 快起手、短命中、长收招，收招末段留一个取消窗口接技能/移动。
 */

/** 起手占整段进度的比例 */
export const ATTACK_RISE = 0.28
/** 命中段结束的进度；之后是收招 */
export const ATTACK_ACTIVE_END = 0.42
/** 收招里可以取消进下一招的进度起点 */
export const ATTACK_CANCEL_AT = 0.7

export type SwingStage = 'idle' | 'windup' | 'active' | 'recovery'

export interface SwingPhase {
  /** 0 = 刚出手，1 = CD 走完 */
  progress: number
  stage: SwingStage
  /** 0..1 的挥击强度（快起慢收的三角包络），直接驱动武器摆幅 */
  intensity: number
  /** 是否进入可取消的收招尾段 */
  cancelable: boolean
}

const IDLE: SwingPhase = { progress: 0, stage: 'idle', intensity: 0, cancelable: false }

/**
 * 按普攻 CD 的剩余 / 总时长算这一刻的挥击相位。
 *
 * 剩余时间超出总 CD（快照比本地快一帧）夹到刚出手，负数夹到已就绪；
 * 非有限输入与非法总时长返回 idle —— 画不出相位时宁可不画，
 * 也不能让 NaN 强度流进 fillRect / 武器角度。
 */
export function swingPhase(remaining: number, total: number): SwingPhase {
  if (!Number.isFinite(remaining) || !Number.isFinite(total) || total <= 0) {
    return { ...IDLE }
  }
  const r = Math.max(0, Math.min(total, remaining))
  const progress = 1 - r / total
  if (r <= 0) return { progress: 1, stage: 'idle', intensity: 0, cancelable: false }
  const intensity = progress < ATTACK_RISE
    ? progress / ATTACK_RISE
    : Math.max(0, 1 - (progress - ATTACK_RISE) / (1 - ATTACK_RISE))
  // 边界留 1e-9：0.35*(1-0.28)/0.35 这类浮点往返会落在 0.28 下方一个 ULP，
  // 严格小于会把「正好起手结束」误判成还在起手（同一招连测两次结果不同）。
  const EPS = 1e-9
  const stage: SwingStage = progress < ATTACK_RISE - EPS
    ? 'windup'
    : progress < ATTACK_ACTIVE_END - EPS ? 'active' : 'recovery'
  return { progress, stage, intensity, cancelable: progress >= ATTACK_CANCEL_AT }
}
