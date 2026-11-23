/**
 * NPC 赠礼回应 —— 送礼物时 NPC 收不收、怎么答，按偏好与好感档位判定。
 *
 * 为什么要做：好感层让「交谈次数」改变关系，但需要一种能让玩家主动推进关系的动作。
 * 赠礼层让四种材料各有去处——货郎收山货、铁匠收赤铁矿、告示牌那边收残玉，
 * 送对了被夸，送错了被婉拒，熟到「信赖」之后什么都收。纯数据，不进协议与存档。
 *
 * ⚠ 偏好与全部台词是 demo 自创（官方无赠礼系统）。
 */
export const LIKED_GIFTS: Record<string, readonly string[]> = {
  huolang: ['zhusun', 'lugen'],
  tiejiang: ['chitiekuang'],
  xuanshangpai: ['canyu'],
}

const ACCEPT: Record<string, string> = {
  huolang: '哎哟，这笋新鲜！算你一份人情。',
  tiejiang: '好矿！这块我收下，回头给你打个顺手的。',
  xuanshangpai: '残玉？这东西该留在碑林里……既然你送我，我替你收着。',
}

const REJECT: Record<string, string> = {
  huolang: '这我可不收，留着自己用吧。',
  tiejiang: '这东西我使不上，拿回去吧。',
  xuanshangpai: '告示牌不收礼，心意我领了。',
}

const TRUSTED = '都是自己人了，你的东西我收下——下回别破费。'
const VALID_TIERS = new Set<string>(['stranger', 'known', 'trusted'])

const isNpc = (id: unknown): id is string =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(LIKED_GIFTS, id)

export function giftResponse(
  npcId: unknown, itemId: unknown, tier: unknown,
): { accepted: boolean; text: string } {
  if (!isNpc(npcId) || typeof itemId !== 'string') return { accepted: false, text: '' }
  if (typeof tier !== 'string' || !VALID_TIERS.has(tier)) return { accepted: false, text: '' }
  const liked = LIKED_GIFTS[npcId].includes(itemId)
  if (liked || tier === 'trusted') {
    return { accepted: true, text: liked ? ACCEPT[npcId] : TRUSTED }
  }
  return { accepted: false, text: REJECT[npcId] }
}
