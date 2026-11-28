/**
 * 信任阶段 —— 由赠礼数、暗号数、化解的旧怨数派生信任度与阶段。
 *
 * 三个计数外部传入；纯数据、不进协议存档。权重与门槛 demo 自创。
 */
export interface TrustInput {
  gifts: number
  secrets: number
  feud: number
}

export interface TrustLevel {
  id: string
  label: string
  min: number
}

export const TRUST_LEVELS: readonly TrustLevel[] = [
  { id: 'wary', label: '戒备', min: 0 },
  { id: 'open', label: '交心', min: 5 },
  { id: 'close', label: '亲近', min: 15 },
  { id: 'confide', label: '托付', min: 30 },
] as const

const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0

/** 信任分：送礼 1、暗号 5、化怨 3 */
export function trustScoreOf(v: TrustInput | null | undefined): number {
  if (!v || typeof v !== 'object') return 0
  return clean(v.gifts) * 1 + clean(v.secrets) * 5 + clean(v.feud) * 3
}

/** 信任阶段 id */
export function trustLevelOf(v: TrustInput | null | undefined): string {
  const s = trustScoreOf(v)
  let level = TRUST_LEVELS[0]
  for (const t of TRUST_LEVELS) if (s >= t.min) level = t
  return level.id
}

export function trustOf(v: TrustInput | null | undefined): string {
  return trustLevelOf(v)
}

/** 是否到了可以托付暗事的阶段 */
export function canShareSecret(v: TrustInput | null | undefined): boolean {
  return trustScoreOf(v) >= TRUST_LEVELS[TRUST_LEVELS.length - 1].min
}

/** 一行可读 */
export function trustLine(v: TrustInput | null | undefined): string {
  const s = trustScoreOf(v)
  const level = TRUST_LEVELS.find((t) => t.id === trustLevelOf(v))!
  return `${level.label}（信任 ${s}）`
}
