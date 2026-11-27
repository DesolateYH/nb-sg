/**
 * 两座关隘节点之间的过路费与名字，复用 gateBetween。
 */
import { gateBetween } from '../world/gateNetwork'

export function gateAdvice(from: unknown, to: unknown): { name: string; toll: number } {
  const g = gateBetween(from, to)
  return g ? { name: g.name, toll: g.toll } : { name: '', toll: 0 }
}
