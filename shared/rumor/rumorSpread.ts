/**
 * 传闻扩散 —— 一条消息传了几手之后说法怎么变，纯数据。
 *
 * ⚠ 传闻与说法 demo 自创。不进协议存档，两端现算同值。
 */
export const SPREAD: Record<string, string[]> = {
  '旧道': [
    '听人说谷外有条旧道。',
    '那旧道通到乱石岗底下，守关的精英看着它。',
    '铁匠年轻时进去过，出来时少了一个人。',
  ],
  '残玉': [
    '溪谷冲下来的玉片不值钱。',
    '玉片是从旧垣墟那边冲下来的。',
    '碑林刻「守」字的碑底下也许还有。',
  ],
}

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(SPREAD, v)

const clean = (hops: number): number =>
  Number.isFinite(hops) && hops >= 0 && Number.isInteger(hops) ? hops : 0

/** 某传闻的三段说法（副本） */
export function spreadStages(id: unknown): string[] {
  return has(id) ? SPREAD[id].slice() : []
}

/** 传了 n 手之后的说法，越界封顶末段 */
export function spreadAt(id: unknown, hops: number): string {
  if (!has(id)) return ''
  const stages = SPREAD[id]
  return stages[Math.min(stages.length - 1, clean(hops))]
}

/** 最大跳数 */
export function hopCount(id: unknown): number {
  return has(id) ? SPREAD[id].length - 1 : 0
}

/** 全部说法连成一段 */
export function spreadText(id: unknown): string {
  return spreadStages(id).join(' ')
}

/** 一行可读，未知给空串 */
export function spreadLine(id: unknown, hops: number): string {
  if (!has(id)) return ''
  return `传到第 ${clean(hops)} 手：${spreadAt(id, hops)}`
}
