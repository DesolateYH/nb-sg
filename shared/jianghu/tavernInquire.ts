/**
 * 酒馆打听 —— 花五铢与声望换情报，条目从江湖传闻派生视图。
 *
 * 五铢 / 声望外部传入；纯数据、不进协议存档。价格与情报 demo 自创。
 */
export interface Inquiry {
  id: string
  cost: number
  minRep: number
  info: string
}

export const INQUIRIES: readonly Inquiry[] = [
  { id: 'road', cost: 20, minRep: 1, info: '往溪谷的筏子逢晴天才开，雨后要等一日。' },
  { id: 'ore', cost: 30, minRep: 0, info: '乱石岗崖面那片暗红是真矿脉，别处的红石头炼不出铁。' },
  { id: 'stele', cost: 50, minRep: 30, info: '残碑林刻「守」字的那块碑下面，据说有条旧道。' },
] as const

const BY_ID = new Map<string, Inquiry>(INQUIRIES.map((q) => [q.id, q]))

const find = (id: unknown): Inquiry | null => {
  if (typeof id !== 'string') return null
  const q = BY_ID.get(id)
  return q ? { ...q } : null
}

const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : -1

export function inquireCost(id: unknown): number {
  const q = find(id)
  return q ? q.cost : 0
}

export function inquireInfo(id: unknown): string {
  const q = find(id)
  return q ? q.info : ''
}

/** 钱够且声望够才能打听 */
export function canInquire(id: unknown, wuzhu: number, rep: number): boolean {
  const q = find(id)
  if (!q) return false
  return clean(wuzhu) >= q.cost && clean(rep) >= q.minRep
}

/** 声望够的话题 id 列表 */
export function inquireTopics(rep: number): string[] {
  const r = clean(rep)
  return INQUIRIES.filter((q) => q.minRep <= Math.max(0, r)).map((q) => q.id)
}

/** 一行可读，未知给空串 */
export function inquireLine(id: unknown): string {
  const q = find(id)
  return q ? `${q.id}（${q.cost} 五铢）：${q.info}` : ''
}
