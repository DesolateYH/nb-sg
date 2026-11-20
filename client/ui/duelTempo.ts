/**
 * 切磋回合的节奏读数。**纯数据函数**，不碰 HUD 与时钟。
 *
 * 为什么要读节奏：切磋打不死人（血最低到 1）、结束还还原血量，所以双方
 * 没有一个「谁赢了」的即时结论。给一句「势均力敌 / 占上风 / 落下风 /
 * 决胜一击」的读数，玩家才知道这一轮是该压上还是该收手。
 *
 * 阈值、文案与颜色都是 **demo 自创的手感参数**（官方没有切磋节奏这套机制）。
 * 这一层只读双方血量现算，不进协议、不进存档，也不改切磋的伤害与还原规则。
 */

export type DuelPhase = 'idle' | 'even' | 'ahead' | 'behind' | 'finisher'

export interface DuelTempo {
  phase: DuelPhase
  label: string
  /** 24 位色号 */
  color: number
}

/** 血量比例领先 / 落后超过这个值才换读数（demo 自创） */
export const DUEL_LEAD = 0.15
/** 双方都低于这个血量比例就是决胜一击 */
const FINISH_RATIO = 0.25

const IDLE: DuelTempo = { phase: 'idle', label: '', color: 0 }

/**
 * 按双方当前 / 最大血量现算切磋节奏。双方都残血时「决胜一击」压过领先读数；
 * 阈值边界留 1e-9 容差，免得 100*(1-0.15) 的浮点尾数把平局读成领先。
 */
export function duelTempo(
  selfHp: number, selfMaxHp: number, foeHp: number, foeMaxHp: number,
): DuelTempo {
  const vals = [selfHp, selfMaxHp, foeHp, foeMaxHp]
  if (!vals.every((v) => Number.isFinite(v)) || selfMaxHp <= 0 || foeMaxHp <= 0) {
    return { ...IDLE }
  }
  const self = Math.max(0, Math.min(1, selfHp / selfMaxHp))
  const foe = Math.max(0, Math.min(1, foeHp / foeMaxHp))
  if (self <= FINISH_RATIO && foe <= FINISH_RATIO) {
    return { phase: 'finisher', label: '决胜一击', color: 0xff9a4a }
  }
  const diff = self - foe
  const eps = 1e-9
  if (diff > DUEL_LEAD + eps) return { phase: 'ahead', label: '占上风', color: 0x8fd98a }
  if (diff < -DUEL_LEAD - eps) return { phase: 'behind', label: '落下风', color: 0xd98a8a }
  return { phase: 'even', label: '势均力敌', color: 0xe8d48a }
}
