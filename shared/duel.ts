/**
 * 切磋 —— 双方同意的 PvP。
 *
 * 这个 demo 从一开始就没有玩家互相攻击的路：伤害只从怪流向玩家、从玩家流向怪。
 * 直接开放 PvP 要面对一整套本不存在的问题（安全区、等级差、抢怪纠纷、
 * 杀人惩罚），而这是个 demo。切磋是那条**代价最小**的路：
 *
 *   - 要双方点头才开始，所以不存在被偷袭
 *   - **打不死人**：血量最低降到 1，到 1 就判定结束
 *   - 结束时把双方的血**还原到开打那一刻**，所以既不是白挨一顿，
 *     也不能当免费药用（还原到满血的话，残血的人拉个人切磋一下就回满了）
 *   - 不给经验、不掉东西、不记悬赏
 *
 * 实现上最重要的一条：`duelFoe()` 在**没有切磋时返回 null**，于是战斗结算里
 * 那几段新增的循环体一次都不会执行。不在切磋中的行为与从前逐位相同。
 */

/** 发起切磋要站多近。比普攻射程宽，但要求看得见对方 */
export const DUEL_RANGE = 260

/** 一场切磋最长多久（秒）。到点自动结束，免得有人挂着不打 */
export const DUEL_MAX_S = 90

/**
 * 切磋里的血量下限。**到 1 就结束**，不是到 0。
 * 用 1 而不是 0，是为了让「打不死人」这件事在数值上也成立：
 * 任何一处漏判都不会真的把人打死。
 */
export const DUEL_MIN_HP = 1

/** 一场进行中的切磋。双方各存一份，key 是各自的 playerId */
export interface DuelState {
  foeId: string
  /** 开打那一刻的血量。结束时还原到它 */
  hp0: number
  /** 还剩多少秒。runTick 每 tick 递减 */
  remain: number
}

/**
 * 切磋里这一击实际能扣多少血：打到 1 就不再扣。
 *
 * NaN 直接返回 0：Math.max(0, Math.min(NaN, …)) 是 NaN，
 * 会透过「打不死人」的下限写进血量。Infinity 仍按旧规则裁到 hp - 1。
 */
export function duelDamage(hp: number, amount: number): number {
  if (Number.isNaN(hp) || Number.isNaN(amount)) return 0
  return Math.max(0, Math.min(amount, hp - DUEL_MIN_HP))
}

/** 这一击之后该结束了吗 */
export function duelOver(hp: number): boolean {
  return hp <= DUEL_MIN_HP
}

/**
 * 传送中断切磋时的提示文案。对离场者说「你」，对留下的人说对方的名字，
 * 这样两边都能立刻明白这场是怎么结束的（而不是只有一句笼统的「切磋结束」）。
 * 名字是可能损坏的外部输入，非字符串/空串退化成「有人」。
 */
export function duelTeleportNotice(nickname: string, teleporter = false): string {
  if (teleporter) return '你传送离开，切磋结束'
  const who = typeof nickname === 'string' && nickname ? nickname : '有人'
  return `${who} 传送离开，切磋结束`
}

export interface DuelTableAudit {
  entries: number
  /** 双方互指、索引一一对称的条目数 */
  paired: number
  /** 对手不在表里 / 自指 / 单向指向的条目数 */
  orphaned: number
  ok: boolean
}

/**
 * 切磋表一致性审计：一份合法的切磋必须双方各存一条且互指。
 * 只读，不修改传入的表；供传送收场后的自检与 falsifier 加固复用。
 */
export function auditDuelTable(entries: Iterable<readonly [string, DuelState]>): DuelTableAudit {
  const table = new Map<string, DuelState>(entries)
  let paired = 0
  let orphaned = 0
  for (const [id, d] of table) {
    const other = d && typeof d.foeId === 'string' ? table.get(d.foeId) : undefined
    if (other && d.foeId !== id && other.foeId === id) paired += 1
    else orphaned += 1
  }
  return { entries: table.size, paired, orphaned, ok: orphaned === 0 }
}
