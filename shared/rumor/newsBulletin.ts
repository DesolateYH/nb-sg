/**
 * 江湖快报 —— 按 tick 轮换的消息，带紧急程度，纯数据。
 *
 * ⚠ 条目与轮换周期 demo 自创。不进协议存档。
 */
export interface Bulletin {
  id: string
  text: string
  priority: number
}

export const BULLETINS: readonly Bulletin[] = [
  { id: 'harvest', text: '山货丰收，采集所得翻倍。', priority: 1 },
  { id: 'bandit', text: '乱石岗有匪出没，行人结伴。', priority: 3 },
  { id: 'festival', text: '修业良机，经验加倍。', priority: 2 },
] as const

const PERIOD = 4000
const safe = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : 0

/** 此刻的快报 */
export function bulletinAt(tick: number): Bulletin {
  return BULLETINS[Math.floor(safe(tick) / PERIOD) % BULLETINS.length]
}

/** 快报条数 */
export function bulletinCount(): number {
  return BULLETINS.length
}

/** 全部快报 id */
export function bulletinIds(): string[] {
  return BULLETINS.map((b) => b.id)
}

/** 是否紧急 */
export function isUrgent(id: unknown): boolean {
  if (typeof id !== 'string') return false
  const b = BULLETINS.find((row) => row.id === id)
  return !!b && b.priority >= 3
}

/** 一行可读 */
export function bulletinLine(tick: number): string {
  return `快报：${bulletinAt(tick).text}`
}
