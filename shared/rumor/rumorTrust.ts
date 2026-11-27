/**
 * 传闻可信度 —— 同一条消息从不同交情的消息源嘴里说出，可信度不同。
 *
 * ⚠ 可信度数值与分档 demo 自创。不进协议存档。
 */
export const TRUST_TABLE: Record<string, Record<string, number>> = {
  '旧道': { stranger: 20, known: 50, trusted: 90 },
  '残玉': { stranger: 30, known: 60, trusted: 80 },
}

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(TRUST_TABLE, v)

/** 可信度，未知给 0 */
export function trustOf(rumor: unknown, tier: unknown): number {
  if (!has(rumor) || typeof tier !== 'string') return 0
  const table = TRUST_TABLE[rumor]
  return Object.prototype.hasOwnProperty.call(table, tier) ? table[tier] : 0
}

/** 可信度分档，坏值给空串 */
export function trustLabel(value: number): string {
  if (!Number.isFinite(value) || value < 0 || value > 100) return ''
  if (value >= 80) return '确凿'
  if (value >= 50) return '可信'
  if (value >= 25) return '存疑'
  return '捕风捉影'
}

/** 是否可信到能据此行动 */
export function canVerify(rumor: unknown, tier: unknown): boolean {
  return trustOf(rumor, tier) >= 80
}

/** 全部传闻 id */
export function trustRumors(): string[] {
  return Object.keys(TRUST_TABLE)
}

/** 一行可读，未知给空串 */
export function trustLine(rumor: unknown, tier: unknown): string {
  const v = trustOf(rumor, tier)
  if (!v) return ''
  return `${rumor}（${tier}）：${trustLabel(v)} ${v}`
}
