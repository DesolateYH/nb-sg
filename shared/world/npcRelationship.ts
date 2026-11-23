/**
 * NPC 关系网 —— 三名村 NPC 之间「谁认识谁、怎么认识」的纯数据关系图。
 *
 * 为什么要做：好感与传闻都是玩家 ↔ NPC 的关系，但 NPC 彼此之间也该是一个小社群。
 * 关系网给「货郎的铁器从哪来」「铁匠的告示谁贴的」这类问题一个可查的答案，让村子
 * 像一个有人情往来的地方，而不是三个各说各话的摊位。纯数据，不进协议、不进存档。
 *
 * ⚠ 全部关系与说明是 demo 自创（官方无 NPC 关系考据）。
 */
export const NPC_IDS: readonly string[] = ['huolang', 'xuanshangpai', 'tiejiang'] as const

const KNOWN = new Set<string>(NPC_IDS)

const EDGES: Record<string, string> = {
  'huolang|tiejiang': '货郎卖的铁器全是铁匠打的，两人按件结账，嘴上却从不客气。',
  'huolang|xuanshangpai': '告示板就在货郎摊西边，他常替不识字的旅人念上面的字。',
  'tiejiang|xuanshangpai': '铁匠接的打造活儿不少来自告示上的悬赏，他因此认得板上的每张告示。',
}

const key = (a: string, b: string): string => [a, b].sort().join('|')

const isNpc = (id: unknown): id is string => typeof id === 'string' && KNOWN.has(id)

export function knows(a: unknown, b: unknown): boolean {
  if (!isNpc(a) || !isNpc(b)) return false
  if (a === b) return true
  return Object.prototype.hasOwnProperty.call(EDGES, key(a, b))
}

/** 无向图上的最短路径。三名 NPC 全连通，所以任意两点都找得到路 */
export function relationPath(from: unknown, to: unknown): string[] {
  if (!isNpc(from) || !isNpc(to)) return []
  if (from === to) return [from]
  const queue: string[][] = [[from]]
  const visited = new Set<string>([from])
  while (queue.length) {
    const path = queue.shift()!
    const last = path[path.length - 1]
    for (const next of NPC_IDS) {
      if (visited.has(next) || !knows(last, next)) continue
      const candidate = [...path, next]
      if (next === to) return candidate
      visited.add(next)
      queue.push(candidate)
    }
  }
  return []
}

export function relationText(a: unknown, b: unknown): string {
  if (!isNpc(a) || !isNpc(b) || a === b) return ''
  return EDGES[key(a, b)] ?? ''
}
