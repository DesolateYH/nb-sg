/**
 * 江湖书信 —— 散落在世界里的几封信，捡到后在书信册里能重读。
 *
 * 为什么要做：地标传说讲地方，精英小传记人物，但世界还缺「住在这里的人留下的话」。
 * 书信层补上这一层：货郎的家书、驿卒的交接、守道者的绝笔——把散落的世界史碎片
 * 交给玩家自己拾起来读。拾取判据来自外部 id 列表，不进协议、不进存档。
 *
 * ⚠ 全部书信与地点是 demo 自创（官方无书信系统）。
 */
export interface Letter {
  id: string
  title: string
  from: string
  body: string
  foundAt: string
  hint: string
}

export const LETTERS: readonly Letter[] = [
  {
    id: 'lt-merchant', title: '货郎家书', from: '货郎', foundAt: '中心村',
    body: '娘：东郊的生意还过得去，就是山路太远。若哪日回不来，就把摊子留给老铁匠。',
    hint: '货郎摊上压着一封没寄出去的信。',
  },
  {
    id: 'lt-courier', title: '驿卒交接', from: '无名驿卒', foundAt: '溪谷',
    body: '交接完毕。西段水浅，涉水可过；东段夜里芦叶遮路，走路要看碑。',
    hint: '溪谷的驿站碑下压着一页交接文书。',
  },
  {
    id: 'lt-guard', title: '守道者绝笔', from: '守道者', foundAt: '古迹',
    body: '碑上的字被苔盖住了，但我们守的东西还在。后来的人若读到这封信，请替我们看一眼那条旧道。',
    hint: '残碑林的碑缝里塞着一封信。',
  },
  {
    id: 'lt-smith', title: '铁匠手记', from: '铁匠', foundAt: '乱石岗',
    body: '赤铁矿的脉在崖面往里三丈。我年轻时跟人进去过一次，出来就再没敢回头看。',
    hint: '赤铁崖的矿堆里有本旧手记。',
  },
] as const

const BY_ID = new Map<string, Letter>(LETTERS.map((l) => [l.id, l]))
const REAL = new Set<string>(LETTERS.map((l) => l.id))

export function letterOf(id: unknown): Letter | null {
  if (typeof id !== 'string') return null
  const row = BY_ID.get(id)
  return row ? { ...row } : null
}

export function lettersFound(ids: unknown): Letter[] {
  const seen = new Set<string>()
  if (Array.isArray(ids)) for (const id of ids) if (typeof id === 'string' && REAL.has(id)) seen.add(id)
  return LETTERS.filter((l) => seen.has(l.id)).map((l) => ({ ...l }))
}

export function letterHint(ids: unknown): string {
  const seen = new Set<string>()
  if (Array.isArray(ids)) for (const id of ids) if (typeof id === 'string' && REAL.has(id)) seen.add(id)
  const next = LETTERS.find((l) => !seen.has(l.id))
  return next ? next.hint : ''
}
