import { MOB_H, MOB_W, PLAYER_H, PLAYER_W } from './constants'
import type { AttackSpec } from './classes'
import type { Facing } from './types'

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

export function boxesOverlap(a: Box, b: Box): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
}

export function circleHitsBox(cx: number, cy: number, r: number, b: Box): boolean {
  const nx = Math.max(b.x, Math.min(cx, b.x + b.w))
  const ny = Math.max(b.y, Math.min(cy, b.y + b.h))
  const dx = cx - nx
  const dy = cy - ny
  return dx * dx + dy * dy <= r * r
}

export function playerBox(p: { x: number; y: number }): Box {
  return { x: p.x, y: p.y, w: PLAYER_W, h: PLAYER_H }
}

export function mobBox(m: { x: number; y: number }): Box {
  return { x: m.x, y: m.y, w: MOB_W, h: MOB_H }
}

/** 朝向前方的近战命中盒，垂直方向以身体中心对齐 */
export function meleeBoxOf(
  x: number, y: number, facing: Facing,
  spec: Extract<AttackSpec, { kind: 'melee_box' }>,
): Box {
  const cx = x + PLAYER_W / 2
  const cy = y + PLAYER_H / 2
  const left = facing === 1 ? cx + spec.offsetX - spec.width / 2 : cx - spec.offsetX - spec.width / 2
  return { x: left, y: cy - spec.height / 2, w: spec.width, h: spec.height }
}
