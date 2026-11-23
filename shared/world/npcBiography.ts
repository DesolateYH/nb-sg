/**
 * NPC 人物小传 —— 三名村 NPC 的来历与近况，名字从 NPCS 现取。
 *
 * 为什么要做：关系网说「他们怎么认识」，小传说「他们各自是谁」。货郎为什么在这里摆摊、
 * 铁匠的炉子什么时候生的、告示牌谁立的——这些答案让村子从三个功能摊位变成一个
 * 有过往的地方。纯数据，不进协议、不进存档。
 *
 * ⚠ 全部小传是 demo 自创（官方 NPC 名录未考据完）。
 */
import { NPCS, type NpcDef } from '../npc'

export interface NpcBio {
  id: string
  name: string
  origin: string
  current: string
}

const STORIES: Record<string, { origin: string; current: string }> = {
  huolang: {
    origin: '祖上在巴郡做行商，货挑子一担挑了三代。到他这辈，索性在谷口搭了个摊。',
    current: '日日守着摊子，嘴上嫌生意清淡，谷里谁欠他人情却记得比账本还清楚。',
  },
  xuanshangpai: {
    origin: '告示板是早年间守陵人立的，后来没人管了，他便自告奋勇来翻告示。',
    current: '每旬换一次板，夜里风大，他总担心木牌上的字被露水洇没。',
  },
  tiejiang: {
    origin: '年轻时跟矿徒进过乱石岗，见过赤铁矿脉，出来后就在谷口支了炉子。',
    current: '炉火常年不熄，接的活从兵器到农具都做，只是再没往那条旧道深处走过。',
  },
}

const byNpc = (npc: NpcDef): NpcBio => ({
  id: npc.id,
  name: npc.name,
  origin: STORIES[npc.id]?.origin ?? '',
  current: STORIES[npc.id]?.current ?? '',
})

export const BIOS: readonly NpcBio[] = NPCS.map(byNpc)

const BY_ID = new Map<string, NpcBio>(BIOS.map((b) => [b.id, b]))

export function bioOf(id: unknown): NpcBio | null {
  if (typeof id !== 'string') return null
  const row = BY_ID.get(id)
  return row ? { ...row } : null
}

export function allBios(): NpcBio[] {
  return BIOS.map((b) => ({ ...b }))
}
