/**
 * NPC 暗号 —— 三名村 NPC 各有一句只对「自己人」说的暗号，答对了才给下文。
 *
 * 为什么要做：暗号是江湖气的来源，也是把传闻线索变成互动的方式——货郎的暗号来自
 * 神话里那句「竹有节」，铁匠的来自赤铁矿，告示牌的来自碑上的「守」字。玩家得先在世界
 * 里读到那些线索，回来说得上来才有下文。纯数据，不进协议、不进存档。
 *
 * ⚠ 三句暗号与解锁文案是 demo 自创（官方无暗号系统）。
 */
export const SECRET_NPCS: readonly string[] = ['huolang', 'tiejiang', 'xuanshangpai'] as const

interface Secret {
  question: string
  answer: string
  unlock: string
  miss: string
}

const SECRETS: Record<string, Secret> = {
  huolang: {
    question: '隐者说，竹最要紧的是什么？',
    answer: '竹有节',
    unlock: '对上了！你读过幽篁里的旧话——柜底那批好货，我给你留着。',
    miss: '不对。竹最要紧的，山民挂在嘴边。',
  },
  tiejiang: {
    question: '我炉里的矿，崖面那片红是什么？',
    answer: '赤铁',
    unlock: '行，你认得这块矿。打造的好料，先紧着你。',
    miss: '再想想，乱石岗那片红到底是什么。',
  },
  xuanshangpai: {
    question: '残碑林里，哪块碑的字刻得最深？',
    answer: '守',
    unlock: '你连这个都留意到了——那下面，确实有东西。',
    miss: '碑上的字苔痕盖着，但有一个最深。',
  },
}

const isNpc = (id: unknown): id is string =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(SECRETS, id)

export function secretQuestion(npcId: unknown): string {
  return isNpc(npcId) ? SECRETS[npcId].question : ''
}

export function trySecret(npcId: unknown, answer: unknown): { ok: boolean; text: string } {
  if (!isNpc(npcId)) return { ok: false, text: '' }
  if (typeof answer !== 'string') return { ok: false, text: SECRETS[npcId].miss }
  const s = SECRETS[npcId]
  if (answer.trim() === s.answer) return { ok: true, text: s.unlock }
  return { ok: false, text: s.miss }
}
