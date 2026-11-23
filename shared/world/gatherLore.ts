/**
 * 采集物传说 —— 四种材料「为什么值钱、从哪来」的一段来历。
 *
 * 为什么要做：采集点给的是「按 E 收一把」的功能，材料在背包里只是一个名字。传说层
 * 把竹笋、芦根、残玉、赤铁矿各写成一段山民口径的来历，让「收了一把笋」和「读到一个
 * 关于竹海的故事」是同一件事。item id 从 GATHER_NODES 现取，名字从 ITEMS 取，
 * 不另抄；纯数据，不进协议、不进存档。
 *
 * ⚠ 全部传说是 demo 自创（官方缺材料来历文案）。
 */
import { GATHER_NODES } from '../gather'
import { ITEMS } from '../items'

export const GATHER_ITEMS: readonly string[] = Array.from(new Set(GATHER_NODES.map((n) => n.item)))

export interface GatherLore {
  item: string
  name: string
  text: string
}

const LORE: Record<string, string> = {
  zhusun: '幽篁里的春笋，顶开湿土就冒头。山民说笋王百年一株，寻常这些嫩笋倒是年年都有——采了还会长，不必心疼。',
  lugen: '潏水湾的芦苇根，泡在水里最饱满。筏工说水声大的地方芦根最甜，拔出来带一股清苦。',
  canyu: '旧垣墟埋着的残玉，是当年那座城留下的。石板缝里随处可见，字已没了，玉还在。',
  chitiekuang: '崩石原的赤铁矿，崖面那片暗红就是它。铁匠认这种矿——炼出来的器物件件顺手，只是得走到乱石岗。',
}

const isItem = (id: unknown): id is string =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(LORE, id)

function nameOf(item: string): string {
  const row = ITEMS[item as keyof typeof ITEMS]
  return row && typeof (row as { name?: unknown }).name === 'string'
    ? (row as { name: string }).name : item
}

export function gatherLoreOf(item: unknown): GatherLore | null {
  if (!isItem(item)) return null
  return { item, name: nameOf(item), text: LORE[item] }
}

export function allGatherLore(): GatherLore[] {
  return GATHER_ITEMS.filter(isItem).map((item) => gatherLoreOf(item)!)
}
