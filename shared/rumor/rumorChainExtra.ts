/**
 * 传闻链补遗 —— 追问传闻时两步才问到底，纯数据。
 *
 * ⚠ 问答与门槛 demo 自创。不进协议存档。
 */
export interface RumorStep {
  question: string
  reply: string
}

export const CHAINS: Record<string, RumorStep[]> = {
  '旧道': [
    { question: '那条旧道到底通哪儿？', reply: '据说是通到乱石岗外头。' },
    { question: '谁真的走过？', reply: '铁匠年轻时进去过，出来时少了一个人。' },
  ],
  '残玉': [
    { question: '溪谷的玉片从哪冲来的？', reply: '上游的旧垣墟。' },
    { question: '那边还有更多吗？', reply: '碑林的碑底下也许埋着。' },
  ],
}

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(CHAINS, v)

const stepAt = (id: unknown, index: number): RumorStep | null => {
  if (!has(id) || !Number.isSafeInteger(index) || index < 0) return null
  const list = CHAINS[id]
  return index < list.length ? { ...list[index] } : null
}

/** 第 n 步问答（副本），越界给 null */
export function chainStep(id: unknown, index: number): RumorStep | null {
  return stepAt(id, index)
}

/** 第 n 步的答复，越界给空串 */
export function chainReply(id: unknown, index: number): string {
  const s = stepAt(id, index)
  return s ? s.reply : ''
}

/** 已问步数，封顶在链长 */
export function chainProgress(id: unknown, asked: readonly boolean[]): number {
  if (!has(id) || !Array.isArray(asked)) return 0
  let n = 0
  for (const a of asked) if (a === true && n < CHAINS[id].length) n++
  return n
}

/** 全部传闻链 id */
export function chainTopics(): string[] {
  return Object.keys(CHAINS)
}

/** 一行可读，未知给空串 */
export function chainLine(id: unknown, index: number): string {
  const s = stepAt(id, index)
  return s ? s.question : ''
}
