/**
 * 天气预兆 —— 「老人们说，这种天气在那一带意味着什么」的四带 × 四天气说法。
 *
 * 为什么要做：天气现在是纯表现色罩，除了脚印褪色没有任何叙事含义。预兆层给每种
 * 天气在每带配一句当地人的解读，让「起雾了」在溪谷和乱石岗说出不同的话。纯文案、
 * 两端按同一 tick 的天气与坐标现算，不进协议、不进存档——和天气本身同一套论证。
 *
 * ⚠ 全部预兆是 demo 自创（官方无天气预兆系统）。
 */
export const OMNES_WEATHER: readonly string[] = ['clear', 'rain', 'fog', 'dust'] as const
export const OMNES_TERRAIN: readonly string[] = ['bamboo', 'creek', 'ruins', 'scree'] as const

const GENERIC: Record<string, string> = {
  clear: '晴空万里，正是赶路的好天气。',
  rain: '细雨落个不停，山民说这是山在换气。',
  fog: '雾起了，远处的路看不分明。',
  dust: '风卷扬尘，老人们说这是谷外的沙吹进来了。',
}

const OMENS: Record<string, Record<string, string>> = {
  bamboo: {
    clear: '竹叶在阳光下反光，山雀叫得比平时欢。',
    rain: '雨水顺着竹叶滴下，笋怕是要冒得更快了。',
    fog: '雾锁竹海，走进去十步就分不清方向。',
    dust: '竹叶蒙了层灰，风一过簌簌往下掉。',
  },
  creek: {
    clear: '溪面映着天光，浅滩的卵石粒粒可数。',
    rain: '溪水涨了一寸，芦根泡得更饱满。',
    fog: '水雾贴着溪面走，亭子像浮在云里。',
    dust: '风把沙吹进溪里，水色浑了一阵。',
  },
  ruins: {
    clear: '残碑的影子拉得老长，碑字反而好认。',
    rain: '雨水洗过断墙，苔痕下的字显出几分。',
    fog: '雾里汉阙只剩半截轮廓，像在等人。',
    dust: '尘落在断墙上，旧垣墟更像一座废城。',
  },
  scree: {
    clear: '日头晒得石头发烫，赤铁矿的红更刺眼。',
    rain: '雨水冲下细沙，露出一小块矿脉。',
    fog: '雾把巨石裹成影子，精英的脚步声格外清楚。',
    dust: '风卷碎石打转，谷壁间全是沙声。',
  },
}

const has = (o: Record<string, unknown>, k: unknown): k is string =>
  typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k)

export function omenText(weather: unknown): string {
  return has(GENERIC, weather) ? GENERIC[weather] : ''
}

export function omenFor(weather: unknown, terrain: unknown): string {
  if (!has(OMENS, terrain) || !has(OMENS[terrain], weather)) return ''
  return OMENS[terrain][weather]
}
