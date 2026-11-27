/**
 * 江湖地位 —— 声望折算出的身份与对话加成，纯数据。
 *
 * ⚠ 档位与加成 demo 自创。不进协议存档。
 */
export interface Standing {
  id: string
  label: string
  min: number
  bonus: number
}

export const STANDINGS: readonly Standing[] = [
  { id: 'nobody', label: '无名之辈', min: 0, bonus: 0 },
  { id: 'known', label: '小有名气', min: 40, bonus: 1 },
  { id: 'famous', label: '一方人物', min: 120, bonus: 3 },
  { id: 'legend', label: '江湖传说', min: 400, bonus: 6 },
] as const

const clean = (rep: number): number =>
  Number.isFinite(rep) && rep >= 0 && Number.isInteger(rep) ? rep : 0

const tierFor = (rep: number): Standing => {
  const r = clean(rep)
  let tier = STANDINGS[0]
  for (const t of STANDINGS) if (r >= t.min) tier = t
  return tier
}

/** 地位档 id，坏声望退首档 */
export function standingOf(rep: number): string {
  return tierFor(rep).id
}

/** 地位档数 */
export function standingCount(): number {
  return STANDINGS.length
}

/** 对话加成 */
export function standingBonus(rep: number): number {
  return tierFor(rep).bonus
}

/** 是否成名（一方人物及以上） */
export function isRenowned(rep: number): boolean {
  return clean(rep) >= STANDINGS[2].min
}

/** 一行可读 */
export function standingLine(rep: number): string {
  const t = tierFor(rep)
  return `${t.label}（声望 ${clean(rep)}，加成 +${t.bonus}）`
}
