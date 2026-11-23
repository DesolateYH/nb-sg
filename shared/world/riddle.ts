/**
 * 谜语 —— 几道与地标、天气、风物挂钩的谜题，答对了给一句兑现的话。
 *
 * 为什么要做：石碑铭文是「给线索解字」，谜语是「把线索反过来问人」——把传说里读到的
 * 东西变成一道能答的题。纯数据，答案由外部传入，两端按同一输入现算，不进协议与存档。
 *
 * ⚠ 全部谜面、答案与文案是 demo 自创（官方无谜语系统）。
 */
export interface Riddle {
  id: string
  question: string
  answer: string
  reward: string
  hint: string
}

export const RIDDLES: readonly Riddle[] = [
  { id: 'rd-bamboo', question: '隐者说，它中空有节，风过成浪，是什么？', answer: '竹', reward: '对了——幽篁里的名字，就从这个字来。', hint: '想想幽篁里满山的东西。' },
  { id: 'rd-creek', question: '它自己找到路，绕谷半圈，水声盖住脚步，是什么？', answer: '溪', reward: '答对了，潏水湾的水就是这样来的。', hint: '溪谷一带终年听得见它。' },
  { id: 'rd-ruins', question: '城没了它还在，碑上刻得最深的是哪个字？', answer: '守', reward: '你读懂了残碑——守的确实是那条旧道。', hint: '残碑林里那个最深的字。' },
  { id: 'rd-scree', question: '崖面泛红，铁匠靠它打兵器，是什么？', answer: '赤铁矿', reward: '没错，赤铁崖的名字就由它而来。', hint: '乱石岗那种泛红的矿。' },
] as const

const BY_ID = new Map<string, Riddle>(RIDDLES.map((r) => [r.id, r]))
const REAL = new Set<string>(RIDDLES.map((r) => r.id))

export function riddleOf(id: unknown): Riddle | null {
  if (typeof id !== 'string') return null
  const row = BY_ID.get(id)
  return row ? { ...row } : null
}

export function answerRiddle(id: unknown, answer: unknown): { ok: boolean; text: string } {
  if (typeof id !== 'string') return { ok: false, text: '' }
  const r = BY_ID.get(id)
  if (!r) return { ok: false, text: '' }
  if (typeof answer === 'string' && answer.trim() === r.answer) return { ok: true, text: r.reward }
  return { ok: false, text: r.hint }
}

export function nextRiddle(solved: unknown): string {
  const seen = new Set<string>()
  if (Array.isArray(solved)) for (const id of solved) if (typeof id === 'string' && REAL.has(id)) seen.add(id)
  const next = RIDDLES.find((r) => !seen.has(r.id))
  return next ? next.question : ''
}
