import { GATHER_NODES } from './gather'
import { ringAt, type Terrain } from './map'
import { ITEMS } from './items'
import { MOBS, MOB_SPAWNS } from './mobs'

/**
 * 分区生态 —— 每一带「出什么怪、产什么」。
 *
 * 全屏地图四带各有一句 hint（bandHint）说这些，但那是客户端拼好的一句；
 * 这里把同一件事做成可查询的数据（mob/item 分别是什么），供图鉴/悬赏/提示
 * 复用。名字仍从 MOBS/ITEMS 现取，常驻怪与采集物从刷新点坐标按 ringAt 归带，
 * 不另抄一份文案 —— 改了地图或物品名自动跟着变。
 *
 * ⚠ 「常驻怪」按刷新点所在带取第一种非精英，与 bandHint 同一口径。
 */
export interface Bestiary { mob: string; item: string }

const EMPTY: Bestiary = { mob: '', item: '' }

export function zoneBestiary(t: Terrain): Bestiary {
  if (typeof t !== 'string') return EMPTY
  const sp = MOB_SPAWNS.find((s) => !s.elite && ringAt(s.x, s.y) === t)
  const node = GATHER_NODES.find((n) => ringAt(n.x, n.y) === t)
  const mob = sp ? MOBS[sp.type]?.name ?? '' : ''
  const item = node ? ITEMS[node.item]?.name ?? '' : ''
  return mob === '' || item === '' ? EMPTY : { mob, item }
}
