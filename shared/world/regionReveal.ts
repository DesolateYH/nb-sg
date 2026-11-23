/**
 * 地图揭幕 —— 第一次踏进某一带时的横幅文案，与故地重游的一句分开。
 *
 * 为什么要做：`zoneBanner` 每次跨带都报同一句地名 + 等级，报久了就成了噪音。揭幕层
 * 把「第一次到」和「又来了」分开：前者给一段有发现感的介绍，后者只给一句短招呼。
 * 纯文案，从 REGIONS 现取，地带名用 placeNameOf，不进协议、不进存档。
 *
 * ⚠ 全部揭幕文案是 demo 自创（官方无跨带揭幕系统）。
 */
import { REGIONS, type RegionId } from './regions'
import { placeNameOf } from './lore'

export interface Reveal {
  region: RegionId
  first: string
  again: string
}

const REVEALS: Record<RegionId, Reveal> = {
  bamboo: {
    region: 'bamboo', first: '竹海在风里起伏，青蛇盘枝——这里是幽篁里，旅途的起点。',
    again: '又回到竹海了。',
  },
  creek: {
    region: 'creek', first: '水声渐响，芦苇没膝——潏水湾到了，浅滩处可以涉水。',
    again: '水声又近了。',
  },
  ruins: {
    region: 'ruins', first: '断墙与汉阙从荒草里立起——旧垣墟，碑上的字已漫漶。',
    again: '断墙又在眼前。',
  },
  scree: {
    region: 'scree', first: '谷壁压下来，赤铁矿泛红——崩石原，守关精英贴壁而立。',
    again: '石头又多了起来。',
  },
}

const isRegion = (id: unknown): id is RegionId =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(REVEALS, id)

export function revealLine(id: unknown, firstTime: boolean): string {
  if (!isRegion(id)) return ''
  return firstTime ? REVEALS[id].first : REVEALS[id].again
}

export function allReveals(): Reveal[] {
  return REGIONS.map((r) => ({ ...REVEALS[r.id] }))
}

export function revealBanner(id: unknown, firstTime: boolean): string {
  if (!isRegion(id)) return ''
  const place = placeNameOf(id)
  const line = revealLine(id, firstTime)
  return firstTime ? `发现新地域 · ${place}\n${line}` : `${place} · ${line}`
}
