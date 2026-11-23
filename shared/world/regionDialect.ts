/**
 * 地带方言 —— 四带各有一个当地人爱用的词，附释义与一句用例。
 *
 * 为什么要做：地名、风物、神话让四带在书面上分开，但「当地人怎么说话」这一层还没有。
 * 一个「巴适」「扯把子」式的方言词，比一段风景描写更快立住一带的气质。纯数据，
 * 从 REGIONS 现取，不进协议、不进存档。
 *
 * ⚠ 四个方言词与用例是 demo 自创的四川风味拟词，非真实方言考据。
 */
import { REGIONS, type RegionId } from './regions'

export interface Dialect {
  region: RegionId
  word: string
  meaning: string
  example: string
}

const DIALECTS: Record<RegionId, Dialect> = {
  bamboo: { region: 'bamboo', word: '巴适', meaning: '舒服、妥帖', example: '这竹林里歇脚，巴适得很。' },
  creek: { region: 'creek', word: '趟水', meaning: '涉水过溪', example: '水不深，趟水就过去了。' },
  ruins: { region: 'ruins', word: '老汉', meaning: '对年长男子的称呼', example: '老汉说，那碑上的字他小时候还认得。' },
  scree: { region: 'scree', word: '硬扎', meaning: '结实、厉害', example: '乱石岗那些精英，硬扎得很。' },
}

export function dialectOf(id: unknown): Dialect | null {
  if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(DIALECTS, id)) return null
  return { ...DIALECTS[id as RegionId] }
}

export function allDialects(): Dialect[] {
  return REGIONS.map((r) => ({ ...DIALECTS[r.id] }))
}
