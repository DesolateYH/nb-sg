/**
 * 招式链（组合技）。
 *
 * QQ三国 官方文本里有大量「按目标身上的追魂风箭层数追加伤害」这类前后招
 * 呼应（游侠 旋风箭 → 追风逐电，剑侍 饮血剑舞 → 分光斩影），但没有把
 * 「按施放顺序加成」写成一条系统。下面是 **demo 自创** 的链层：
 * 在限定时间内按既定顺序接招，第二招吃一份伤害加成。
 *
 * 纯数据、不进协议：调用方记录上一招的名字，本文件只做匹配与派生。
 */

export interface SkillChain {
  from: string
  to: string
  /** 伤害加成比例，0.15 = +15% */
  bonus: number
  name: string
}

/** demo 自创的三条链，名字取自官方招式 */
export const CHAIN_DEFS: readonly SkillChain[] = [
  { from: '旋风箭', to: '追风逐电', bonus: 0.15, name: '风箭追击' },
  { from: '饮血剑舞', to: '分光斩影', bonus: 0.12, name: '剑势连环' },
  { from: '泣血斧', to: '怒海狂涛', bonus: 0.12, name: '血斧连环' },
]

const text = (v: unknown): string => (typeof v === 'string' ? v : '')

function findChain(from: unknown, to: unknown): SkillChain | null {
  const a = text(from)
  const b = text(to)
  if (!a || !b) return null
  return CHAIN_DEFS.find((c) => c.from === a && c.to === b) ?? null
}

/** 按顺序接招的加成倍率。不成链或非字符串输入返回 1 */
export function chainBonus(from: string, to: string): number {
  const c = findChain(from, to)
  return c ? 1 + c.bonus : 1
}

/** 把链加成作用到伤害。非法伤害归零，不成链时逐位不变 */
export function chainDamage(damage: number, from: string, to: string): number {
  const d = Number.isFinite(damage) && damage > 0 ? damage : 0
  const result = d * chainBonus(from, to)
  return Number.isFinite(result) ? Math.round(result) : 0
}

/** 链的中文名，供技能页提示。不成链返回空串 */
export function chainLabel(from: string, to: string): string {
  const c = findChain(from, to)
  return c ? `${c.name}：${c.to} 接 ${c.from} 伤害 +${Math.round(c.bonus * 100)}%` : ''
}
