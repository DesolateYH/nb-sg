/**
 * 传闻影响 —— 一条消息传开后对江湖关系的作用，纯数据。
 *
 * ⚠ 影响文案与分值 demo 自创。不进协议存档。
 */
export interface Impact {
  text: string
  score: number
}

export const IMPACTS: Record<string, Impact> = {
  '旧道': { text: '让铁匠想起旧事，沉默了好久。', score: -3 },
  '残玉': { text: '货郎的生意因此好了几天。', score: 2 },
  '守字碑': { text: '守碑老人被问得多了，反倒愿意说。', score: 4 },
}

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(IMPACTS, v)
const find = (id: unknown): Impact | null => has(id) ? { ...IMPACTS[id] } : null

/** 影响（副本），未知给 null */
export function impactOf(id: unknown): Impact | null {
  return find(id)
}

/** 影响分值，未知给 0 */
export function impactScore(id: unknown): number {
  const i = find(id)
  return i ? i.score : 0
}

/** 是否有害（分值 <0） */
export function isHarmful(id: unknown): boolean {
  return impactScore(id) < 0
}

/** 全部有影响的传闻 */
export function impactRumors(): string[] {
  return Object.keys(IMPACTS)
}

/** 一行可读，未知给空串 */
export function impactLine(id: unknown): string {
  const i = find(id)
  return i ? `${i.text}（${i.score >= 0 ? '+' : ''}${i.score}）` : ''
}
