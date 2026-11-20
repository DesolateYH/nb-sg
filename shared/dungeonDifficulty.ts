/**
 * 副本难度。
 *
 * 副本（shared/dungeon）解决了「这一趟有没有终点」，但同一张副本打第二遍
 * 和第一遍该是不一样的：难度补的就是这条纵向轴 —— 普通 / 困难 / 噩梦，
 * 怪更硬更疼、奖励更高，且按等级逐档解锁。
 *
 * 三档系数都是**纯数据**：两端查同一张表、算同一个倍率，不进协议、不进存档。
 * 真副本实例里把难度倍率乘到刷出来的怪身上是服务端的事，这里只提供乘数。
 *
 * ⚠ 全部数值 demo 自创。官方数值只认 qq-sanguo-official-data.md，那份文档
 * 没有副本难度体系；量级压在「能感觉到、但不翻倍的尴尬区间」——最难也就
 * 血 2.2 倍、伤 1.8 倍，配合奖励 2.5 倍，值得挑战又不至于劝退。
 */
export type DifficultyId = 'normal' | 'hard' | 'nightmare'

export interface DifficultyDef {
  id: DifficultyId
  name: string
  /** 怪物血量倍率 */
  mobHpMul: number
  /** 怪物伤害倍率 */
  mobDmgMul: number
  /** 结算奖励倍率 */
  rewardMul: number
  /** 在副本入口等级之上再加几级才解锁 */
  unlockBonus: number
}

export const DIFFICULTIES: Record<DifficultyId, DifficultyDef> = {
  normal: { id: 'normal', name: '普通', mobHpMul: 1, mobDmgMul: 1, rewardMul: 1, unlockBonus: 0 },
  hard: { id: 'hard', name: '困难', mobHpMul: 1.5, mobDmgMul: 1.35, rewardMul: 1.6, unlockBonus: 3 },
  nightmare: {
    id: 'nightmare', name: '噩梦', mobHpMul: 2.2, mobDmgMul: 1.8, rewardMul: 2.5, unlockBonus: 6,
  },
}

const DIFFICULTY_IDS: readonly DifficultyId[] = ['normal', 'hard', 'nightmare']

export function difficultyIds(): DifficultyId[] {
  return DIFFICULTY_IDS.slice()
}

/** id 来自客户端，是不受信任的输入：先收窄再查自有属性 */
export function difficultyOf(id: DifficultyId): DifficultyDef | null {
  if (typeof id !== 'string') return null
  if (!Object.prototype.hasOwnProperty.call(DIFFICULTIES, id)) return null
  return DIFFICULTIES[id] ?? null
}

export function isDifficultyId(v: unknown): v is DifficultyId {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(DIFFICULTIES, v)
}

/**
 * 按难度放大怪的血 / 伤。基数非有限或不为正、难度查不到都回 0：
 * 让坏值变成 0（刷不出怪）比变成 NaN（结算里到处传染）安全。
 */
function scale(base: number, id: DifficultyId, mul: keyof DifficultyDef): number {
  const def = difficultyOf(id)
  if (def === null) return 0
  if (!Number.isFinite(base) || base <= 0) return 0
  const factor = def[mul]
  if (typeof factor !== 'number' || !Number.isFinite(factor)) return 0
  return Math.round(base * factor)
}

export function scaledMobHp(base: number, id: DifficultyId): number {
  return scale(base, id, 'mobHpMul')
}

export function scaledMobDmg(base: number, id: DifficultyId): number {
  return scale(base, id, 'mobDmgMul')
}

/**
 * 这个等级在这张副本里能开的难度。普通永远开；困难 / 噩梦按 unlockBonus
 * 在入口等级之上叠加。等级或入口等级坏掉时只放行普通 —— 宁可少开，不可
 * 让 NaN >= N 为假之外把高难错开给没到等级的人。
 */
export function unlockDifficulty(level: number, entryLevel: number): DifficultyId[] {
  if (!Number.isFinite(level) || !Number.isFinite(entryLevel)) return ['normal']
  return difficultyIds().filter((id) => {
    const def = DIFFICULTIES[id]
    return def.unlockBonus === 0 || level >= entryLevel + def.unlockBonus
  })
}
