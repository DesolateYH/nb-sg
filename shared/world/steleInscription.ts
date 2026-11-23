/**
 * 石碑铭文 —— 四处残碑的漫漶字形，给出线索才能解出全文。
 *
 * 为什么要做：残碑林、断阙门这些地标已经立起来了，但碑上只有一句「字已漫漶」。
 * 铭文层把「漫漶」做成可解的小谜题：先看见磨损的字形，再从别处听来线索，回去解出
 * 全文——把地标从拍照点变成一处需要动脑的探索。纯数据，线索由外部传入，不进协议、
 * 不进存档；解出与否由客户端按同一线索复算。
 *
 * ⚠ 全部字形、全文与线索是 demo 自创（官方无碑文考据）。
 */
export interface Inscription {
  id: string
  glyphs: string
  decoded: string
  hint: string
  clue: string
}

const INSCRIPTIONS: readonly Inscription[] = [
  { id: 'lm-canbei', glyphs: '□□守□□古道□', decoded: '守道者，不使得通。', hint: '铁匠提过碑底那个最深的字。', clue: '守' },
  { id: 'lm-duanque', glyphs: '半阙□东□归人', decoded: '阙半倾，东望归人。', hint: '驿站碑文说半边阙楼指着谷外。', clue: '东' },
  { id: 'lm-chitie', glyphs: '赤□□脉□□在此', decoded: '赤铁之脉，藏于此崖。', hint: '货郎说崖面的红是矿脉。', clue: '赤' },
  { id: 'lm-wangzhu', glyphs: '□海□□风过成□', decoded: '竹海无边，风过成浪。', hint: '分区风物里写过竹海的风。', clue: '风' },
] as const

const BY_ID = new Map<string, Inscription>(INSCRIPTIONS.map((i) => [i.id, i]))

export function inscriptionOf(id: unknown): Inscription | null {
  if (typeof id !== 'string') return null
  const row = BY_ID.get(id)
  return row ? { ...row } : null
}

export function allInscriptions(): Inscription[] {
  return INSCRIPTIONS.map((i) => ({ ...i }))
}

export function decodeInscription(id: unknown, clue: unknown): string {
  if (typeof id !== 'string') return ''
  const row = BY_ID.get(id)
  if (!row) return ''
  if (typeof clue === 'string' && clue.trim() === row.clue) return row.decoded
  return `碑文字迹漫漶，只看得清「${row.glyphs}」，还差些线索。`
}
