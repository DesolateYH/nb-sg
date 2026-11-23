/**
 * 地带创世神话 —— 四带地名「为什么叫这个」的来历传说。
 *
 * 为什么要做：分区表给了四带名字与风物，但名字从哪来没人讲。神话层给每带一段可讲的
 * 起源故事（幽篁里为什么多竹、潏水湾的水从哪来、旧垣墟的碑谁立的、崩石原的石头
 * 怎么堆起来），让地名从标签变成有来历的地方。纯数据，不进协议、不进存档。
 *
 * ⚠ 全部神话与引语是 demo 自创（官方只给了「巴郡东郊」总名）。
 */
import { REGIONS, type RegionId } from './regions'

export interface RegionMyth {
  id: RegionId
  title: string
  text: string
  quote: string
}

const MYTHS: Record<RegionId, RegionMyth> = {
  bamboo: {
    id: 'bamboo', title: '幽篁里的来历',
    text: '相传汉末有隐者避乱入谷，沿坡种竹，说竹有节，人亦当有节。竹海逐年蔓延，村人便称这里幽篁里。',
    quote: '「竹有节，人不可无节。」',
  },
  creek: {
    id: 'creek', title: '潏水湾的来历',
    text: '谷中本无溪。传言山腹里住着一条潏水，某年顶开岩缝涌出，绕谷半圈才停下，于是有了潏水湾。',
    quote: '「水自己找到了路，人只是跟着走。」',
  },
  ruins: {
    id: 'ruins', title: '旧垣墟的来历',
    text: '这里原有一座城，后来城废了，只剩断墙与汉阙。碑上的字被苔盖住，唯独一个「守」字最深。',
    quote: '「城没了，守城的话还在。」',
  },
  scree: {
    id: 'scree', title: '崩石原的来历',
    text: '谷壁年年崩落，碎石堆成海。山民说那是山在慢慢塌，塌到最后会露出一条通谷外的旧道。',
    quote: '「石头会说话，只是说得比人慢。」',
  },
}

function isRegion(id: unknown): id is RegionId {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(MYTHS, id)
}

export function mythOf(id: unknown): RegionMyth | null {
  if (!isRegion(id)) return null
  return { ...MYTHS[id] }
}

export function allMyths(): RegionMyth[] {
  return REGIONS.map((r) => ({ ...MYTHS[r.id] }))
}

export function mythQuote(id: unknown): string {
  return isRegion(id) ? MYTHS[id].quote : ''
}
