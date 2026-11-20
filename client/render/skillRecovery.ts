/**
 * 技能前摇 / 后摇的相位判定。**纯数据函数**，不碰 Phaser / 时钟。
 *
 * 为什么要分前后摇：技能按下后先读条（castTime，前摇），读完还有一段收招
 * （后摇）才回到可行动。动作游戏的手感关键是**后摇末段可以取消**——
 * 允许接移动或下一招，连招才顺；整段锁死会让每次放招都像卡了一下。
 *
 * 取消比例是 **demo 自创的手感参数**（官方只公布了个别招的 CD，不公布前后摇）。
 * 这一层只回答「现在处于哪一段、能不能取消」，不改 skillCds 的权威递减，
 * 也不改 sim 的施法闸门。
 */

export type RecoveryPhase = 'cast' | 'recovery' | 'ready'

export interface SkillRecovery {
  phase: RecoveryPhase
  /** 剩余 CD 占总 CD 的比例，0..1 */
  ratio: number
  /** 后摇末段允许取消 */
  cancelable: boolean
}

/** 后摇剩余占比低于这个值就可以取消（demo 自创） */
export const RECOVERY_CANCEL_RATIO = 0.18

const READY: SkillRecovery = { phase: 'ready', ratio: 0, cancelable: false }

/**
 * 按技能 CD 剩余 / 总时长与该招前摇算相位。
 * 前摇长过总 CD 时整段都算前摇（不会出现「还没读完条就在收招」）；
 * 坏输入与非法总时长退化为就绪，绝不把 NaN 比例流进绘制。
 */
export function skillRecovery(
  cdRemaining: number, cdTotal: number, castTime: number,
): SkillRecovery {
  if (!Number.isFinite(cdRemaining) || !Number.isFinite(cdTotal)
    || !Number.isFinite(castTime) || cdTotal <= 0) {
    return { ...READY }
  }
  if (cdRemaining <= 0) return { ...READY }
  const ratio = Math.min(1, Math.max(0, cdRemaining / cdTotal))
  const cast = Math.min(cdTotal, Math.max(0, castTime))
  // 前摇占据进度条的前 cast/cdTotal 段；剩余比例还高于它时就是在前摇
  if (ratio > 1 - cast / cdTotal) {
    return { phase: 'cast', ratio, cancelable: false }
  }
  return { phase: 'recovery', ratio, cancelable: ratio <= RECOVERY_CANCEL_RATIO }
}
