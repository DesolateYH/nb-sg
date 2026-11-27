/**
 * 铁 mine方位 —— 从既有静态表（地标）现算的纯数据只读模块。
 * 两端现算同值，不进协议、不进存档、不新增 id union。
 * ⚠ 展示用的名称 / 分类 / 文案均由既有表派生或 demo 自创，非官方数据。
 * 外部输入一律守门（typeof / hasOwnProperty / Number.isFinite / 取模折正）。
 */
import { LANDMARKS, landmarkPos } from '../landmarks'

export interface MapNode { id: string; name: string; x: number; y: number }
const _NODES: MapNode[] = LANDMARKS.map((r) => ({
  id: String(r.id),
  name: (r.name) as string,
  x: (landmarkPos(r).x) as number,
  y: (landmarkPos(r).y) as number,
}))
for (const n of _NODES) Object.freeze(n)
export const NODES: readonly MapNode[] = Object.freeze(_NODES)

function nodeOf(id: unknown): MapNode | null {
  if (typeof id !== 'string') return null
  const found = NODES.find((n) => n.id === id)
  return found ? { ...found } : null
}

function finiteNode(n: MapNode | null): n is MapNode {
  return !!n && Number.isFinite(n.x) && Number.isFinite(n.y)
}

export function distanceBetween(a: unknown, b: unknown): number {
  const na = nodeOf(a)
  const nb = nodeOf(b)
  if (!finiteNode(na) || !finiteNode(nb)) return 0
  const d = Math.hypot(na.x - nb.x, na.y - nb.y)
  return Number.isFinite(d) ? d : 0
}

export function nearestNode(x: unknown, y: unknown, maxDist?: unknown): MapNode | null {
  if (typeof x !== 'number' || !Number.isFinite(x)) return null
  if (typeof y !== 'number' || !Number.isFinite(y)) return null
  const limit = maxDist === undefined ? Infinity
    : (typeof maxDist === 'number' && Number.isFinite(maxDist) ? maxDist : NaN)
  if (Number.isNaN(limit) || (Number.isFinite(limit) && limit <= 0)) return null
  let best: MapNode | null = null
  let bestD = Infinity
  for (const n of NODES) {
    if (!finiteNode(n)) continue
    const dx = x - n.x
    const dy = y - n.y
    if (Math.abs(dx) >= bestD || Math.abs(dy) >= bestD) continue
    const d = Math.hypot(dx, dy)
    if (!Number.isFinite(d) || d >= bestD || d > limit) continue
    bestD = d
    best = n
  }
  return best ? { ...best } : null
}

const DIRS: readonly string[] = ['东', '东南', '南', '西南', '西', '西北', '北', '东北']

export function bearingBetween(from: unknown, to: unknown): string {
  const a = nodeOf(from)
  const b = nodeOf(to)
  if (!finiteNode(a) || !finiteNode(b)) return ''
  const dx = b.x - a.x
  const dy = b.y - a.y
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return ''
  const ang = Math.atan2(dy, dx)
  const i = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8
  return DIRS[i] ?? ''
}

export function nodesInRadius(x: unknown, y: unknown, r: unknown): MapNode[] {
  if (typeof x !== 'number' || !Number.isFinite(x)) return []
  if (typeof y !== 'number' || !Number.isFinite(y)) return []
  if (typeof r !== 'number' || !Number.isFinite(r) || r <= 0) return []
  return NODES.filter((n) => finiteNode(n) && Math.hypot(n.x - x, n.y - y) <= r)
    .map((n) => ({ ...n }))
}
