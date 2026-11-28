/**
 * 声望效果 —— 声望够高才享有的对话待遇，纯数据。
 *
 * ⚠ 效果与门槛 demo 自创。不进协议存档。
 */
export interface RepEffect {
  id: string
  minRep: number
  text: string
}

export const EFFECTS: readonly RepEffect[] = [
  { id: 'discount', minRep: 20, text: '货郎给你算便宜些。' },
  { id: 'secret', minRep: 50, text: '铁匠肯说旧道的事。' },
  { id: 'intro', minRep: 80, text: '告示老人替你引荐。' },
] as const

const BY_ID = new Map<string, RepEffect>(EFFECTS.map((e) => [e.id, e]))
const find = (id: unknown): RepEffect | null => {
  if (typeof id !== 'string') return null
  const e = BY_ID.get(id)
  return e ? { ...e } : null
}

/** 效果（副本），未知给 null */
export function effectOf(id: unknown): RepEffect | null {
  return find(id)
}

/** 是否声望够解锁 */
export function isUnlockedEffect(id: unknown, rep: number): boolean {
  const e = find(id)
  return !!e && Number.isFinite(rep) && rep >= e.minRep && Number.isInteger(rep)
}

/** 全部效果 id */
export function effectIds(): string[] {
  return EFFECTS.map((e) => e.id)
}

/** 效果数 */
export function effectCount(): number {
  return EFFECTS.length
}

/** 一行可读，未知给空串 */
export function effectLine(id: unknown): string {
  const e = find(id)
  return e ? `${e.text}（声望 ${e.minRep}）` : ''
}
