/**
 * 耳语网络 —— 谁会把话悄悄传给谁，信任够才肯说，纯数据。
 *
 * ⚠ 传话边与门槛 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface WhisperEdge {
  from: string
  to: string
  minTrust: number
}

const IDS = NPC_PROFILES.map((p) => p.id)
const KNOWN = new Set<string>(IDS)

export const WHISPERS: readonly WhisperEdge[] = [
  { from: 'huolang', to: 'tiejiang', minTrust: 10 },
  { from: 'tiejiang', to: 'xuanshangpai', minTrust: 15 },
  { from: 'xuanshangpai', to: 'huolang', minTrust: 8 },
].filter((e) => KNOWN.has(e.from) && KNOWN.has(e.to) && e.from !== e.to)

const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const clean = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : -1

/** 某人传出的耳语边（副本），未知给空 */
export function whisperFrom(from: unknown): WhisperEdge[] {
  if (!isNpc(from)) return []
  return WHISPERS.filter((e) => e.from === from).map((e) => ({ ...e }))
}

/** 信任够时能听到谁说的 */
export function whisperTargets(from: unknown, trust: number = 0): string[] {
  const t = clean(trust)
  if (t < 0) return []
  return whisperFrom(from).filter((e) => e.minTrust <= t).map((e) => e.to)
}

/** 能否传话 */
export function canWhisper(from: unknown, to: unknown, trust: number): boolean {
  if (!isNpc(from) || !isNpc(to)) return false
  return whisperTargets(from, trust).includes(to)
}

/** 耳语可达的最短路径，不可达给空 */
export function whisperPath(from: unknown, to: unknown, trust: number): string[] {
  if (!isNpc(from) || !isNpc(to)) return []
  if (from === to) return [from]
  const seen = new Set<string>([from])
  const queue: string[][] = [[from]]
  while (queue.length) {
    const path = queue.shift()!
    const last = path[path.length - 1]
    for (const next of whisperTargets(last, trust)) {
      if (next === to) return [...path, next]
      if (seen.has(next)) continue
      seen.add(next)
      queue.push([...path, next])
    }
  }
  return []
}

/** 一行可读，未知给空串 */
export function whisperLine(from: unknown, trust: number = 0): string {
  const targets = whisperTargets(from, trust)
  return targets.length ? `${from}会把话传给：${targets.join('、')}` : ''
}
