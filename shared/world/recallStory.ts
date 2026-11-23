/**
 * 回城叙事 —— 用回城符那一刻的一句「从哪儿回来、什么时辰回来」的话。
 *
 * 为什么要做：回城符现在是「传送 + 清路径」的纯功能，用完什么也没留下。回城叙事
 * 把回城那一下写成一句有画面感的话——从乱石岗深夜回来和从竹林正午回来不是同一句。
 * 输入的地带/天气/时辰都已存在于快照，纯文案现算，不进协议、不进存档。
 *
 * ⚠ 全部回城文案是 demo 自创（官方无回城叙事）。
 */
export const RECALL_BANDS: readonly string[] = ['bamboo', 'creek', 'ruins', 'scree'] as const

const BAND_LINE: Record<string, string> = {
  bamboo: '竹影在眼前一晃，人已经站在村口。',
  creek: '水声忽然远去，鞋底还是湿的。',
  ruins: '断墙的影子退后，碑上的字还留在眼底。',
  scree: '碎石的响声散了，掌心仿佛还硌着矿粉。',
}

const NIGHT = '夜色跟着你一起回到村口，灯火反而更亮了。'
const DAY = '日光一晃，熟悉的两间茅屋就在眼前。'
const NIGHT_SHICHEN = new Set<string>(['子时', '丑时', '寅时', '戌时', '亥时'])

const has = (o: Record<string, unknown>, k: unknown): k is string =>
  typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k)

function bandLine(band: unknown): string {
  return has(BAND_LINE, band) ? BAND_LINE[band] : '眼前景致一晃，人已经回到村口。'
}

export function recallLine(ctx: {
  band: unknown; level: number; weather: unknown; shichen: unknown
} | null | undefined): string {
  if (!ctx) return bandLine(null)
  const isNight = typeof ctx.shichen === 'string' && NIGHT_SHICHEN.has(ctx.shichen)
  return `${bandLine(ctx.band)}${isNight ? NIGHT : DAY}`
}

export function recallHint(band: unknown): string {
  if (!has(BAND_LINE, band)) return ''
  return `自${band === 'scree' ? '崩石原' : band === 'ruins' ? '旧垣墟' : band === 'creek' ? '潏水湾' : '幽篁里'}回村 · 符纸一燃便到`
}
