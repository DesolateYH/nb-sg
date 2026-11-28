/**
 * 羁绊阈值 —— 交情多深才解锁某项，纯数据。
 *
 * ⚠ 功能与门槛 demo 自创。不进协议存档。
 */
export const THRESHOLDS: Record<string, number> = {
  '闲聊': 3,
  '赠礼': 8,
  '托付': 20,
  '结义': 40,
}

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(THRESHOLDS, v)
const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0

/** 某功能所需羁绊，未知给 0 */
export function thresholdOf(feature: unknown): number {
  return has(feature) ? THRESHOLDS[feature] : 0
}

/** 是否已达标 */
export function isReached(feature: unknown, bond: number): boolean {
  return has(feature) && clean(bond) >= THRESHOLDS[feature]
}

/** 全部功能 id */
export function featureIds(): string[] {
  return Object.keys(THRESHOLDS)
}

/** 下一个未达标的功能门槛，全达给 null */
export function nextThreshold(bond: number): { id: string; need: number } | null {
  const b = clean(bond)
  const candidates = featureIds()
    .filter((id) => THRESHOLDS[id] > b)
    .sort((a, c) => THRESHOLDS[a] - THRESHOLDS[c])
  return candidates.length ? { id: candidates[0], need: THRESHOLDS[candidates[0]] } : null
}

/** 一行可读，未知给空串 */
export function thresholdLine(feature: unknown): string {
  if (!has(feature)) return ''
  return `${feature}：羁绊 ${THRESHOLDS[feature]}`
}
