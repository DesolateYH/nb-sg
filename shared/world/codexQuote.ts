/**
 * 图鉴引言 —— 每条图鉴（四种怪 + 六只精英）前面的一句题词式引言。
 *
 * 为什么要做：图鉴条目现在只有名字与进度，缺一句能「定调」的话。引言不是数据说明，
 * 而是像旧书卷首的题词——「竹有节，蛇有毒」这种一眼能记住的短句。id 从 MOB_TYPES 与
 * ELITE_IDS 现取，不另开表；纯数据，不进协议、不进存档。
 *
 * ⚠ 十条引言是 demo 自创（官方无图鉴题词）。
 */
import { MOB_TYPES } from './monsterFolklore'
import { ELITE_IDS } from './eliteLore'

export const QUOTE_IDS: readonly string[] = [...MOB_TYPES, ...ELITE_IDS]

const QUOTES: Record<string, string> = {
  zhuyeqing: '青在叶，毒在牙。',
  xiaomihou: '你追它停，你停它追。',
  hongdiao: '一身锈红，钻得进任何缝。',
  xiaohongzhu: '圆滚滚的身子，撞得人后退。',
  e1: '西壁之下，暗红无声。',
  e2: '风绕着它走，它不动。',
  e3: '石堆高处，最老的那双眼睛。',
  e4: '崖上磨痕，是站岗站出来的。',
  e5: '背阴处的两点亮，不是灯。',
  e6: '旧道尽头，过它即出谷。',
}

export function quoteOf(id: unknown): string {
  if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(QUOTES, id)) return ''
  return QUOTES[id]
}

export function allQuotes(): Array<{ id: string; quote: string }> {
  return QUOTE_IDS.map((id) => ({ id, quote: quoteOf(id) }))
}
