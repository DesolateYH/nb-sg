/**
 * 区域天气台词 —— NPC 按当前天气与所在带换一句招呼（角色口吻，区别于风物预兆）。
 *
 * 为什么要做：`weatherOmen` 是「老人们说」的旁白，这里是「他当面跟你说」的话。
 * 同一个货郎，晴天催你赶路、雨天抱怨潮气、雾天让你当心、扬尘天捂鼻子；再叠上所在带
 * 的一句 tail，同一场雨在竹林和乱石岗说出的话不同。纯文案，按 tick 的天气与坐标
 * 现算，不进协议、不进存档。
 *
 * ⚠ 全部招呼与地带尾巴是 demo 自创（官方无天气对话）。
 */
export const GREETING_NPCS: readonly string[] = ['huolang', 'xuanshangpai', 'tiejiang'] as const

const WEATHER_WORDS: Record<string, string> = {
  clear: '晴天', rain: '雨天', fog: '雾天', dust: '扬尘天',
}

const BASE: Record<string, Record<string, string>> = {
  huolang: {
    clear: '好天气，正该赶路——要点什么？',
    rain: '这雨下得，货都潮了。买药可得看仔细。',
    fog: '雾大，走慢些，别踩空了。',
    dust: '一嘴的沙……进来喝口水再说。',
  },
  xuanshangpai: {
    clear: '天好，告示前人多，接活得趁早。',
    rain: '下雨天告示字都洇了，凑近点看。',
    fog: '雾里看不清牌子，我替你念。',
    dust: '风沙糊了告示，等这阵过去再来。',
  },
  tiejiang: {
    clear: '天晴，炉火旺，打铁正合适。',
    rain: '潮气重，铁容易锈，得勤擦。',
    fog: '雾气进炉，火候不好拿捏。',
    dust: '沙子落进炉里，今天不接细活。',
  },
}

const TAIL: Record<string, string> = {
  bamboo: '竹叶上全是水。',
  creek: '溪边风大。',
  ruins: '碑面滑得很。',
  scree: '石头上打滑。',
}

const has = (o: Record<string, unknown>, k: unknown): k is string =>
  typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k)

export function weatherGreeting(npc: unknown, weather: unknown, terrain: unknown): string {
  if (!has(BASE, npc) || !has(WEATHER_WORDS, weather) || !has(TAIL, terrain)) return ''
  return `${BASE[npc][weather]}${TAIL[terrain]}`
}
