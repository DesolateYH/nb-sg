/**
 * 十二时辰 —— 把既有 8 分钟昼夜周期切成十二段，给每段一个时辰名与一句叙事。
 *
 * 为什么要做：昼夜只有「白天/黑夜」两态，玩家看久了只当是一层色罩。十二时辰把同一
 * 条 tick 轴读出十二个名字（子、丑、寅……），让「现在是什么时候」变成可读的世界
 * 信息，也为夜话 / 彩蛋提供判据。与天色同一套论证：tick 已在快照里，两端从同一个
 * tick 算同一个时辰，不进协议、不进存档。
 *
 * ⚠ 时辰名取自传统十二时辰（常识，非 QQ三国 考据）；每辰的叙事文案是 demo 自创。
 */
import { DAY_LENGTH_S, TICK_RATE } from '../constants'

export interface Shichen {
  name: string
  flavor: string
  isNight: boolean
}

export const TICKS_PER_SHICHEN = (DAY_LENGTH_S / 12) * TICK_RATE

export const SHICHEN: readonly Shichen[] = [
  { name: '子时', flavor: '子时·夜半，谷中虫鸣渐稀，只有溪水还在响。', isNight: true },
  { name: '丑时', flavor: '丑时·鸡鸣，村舍的灯早熄了，精英的影子贴着谷壁。', isNight: true },
  { name: '寅时', flavor: '寅时·平旦，东边天色泛青，竹叶上的露水压弯了枝。', isNight: true },
  { name: '卯时', flavor: '卯时·日出，货郎挑开摊帘，一天的生计开始了。', isNight: false },
  { name: '辰时', flavor: '辰时·食时，山间的雾还没散，芦根上的水珠最饱满。', isNight: false },
  { name: '巳时', flavor: '巳时·隅中，日头升高，竹影缩到脚下，蛇都躲进阴处。', isNight: false },
  { name: '午时', flavor: '午时·日中，日头正当顶，汉阙的影子短得几乎看不见。', isNight: false },
  { name: '未时', flavor: '未时·日昳，风向转了，残碑林里才有了一点凉意。', isNight: false },
  { name: '申时', flavor: '申时·哺时，驿站的黄幡被风卷起，赶路人该动身了。', isNight: false },
  { name: '酉时', flavor: '酉时·日入，天边染成橘红，铁匠的炉火反而更亮了。', isNight: false },
  { name: '戌时', flavor: '戌时·黄昏，最后一线光落在断墙上，碑字变得可辨。', isNight: true },
  { name: '亥时', flavor: '亥时·人定，谷口归于寂静，只有守关精英还醒着。', isNight: true },
] as const

function safeIndex(tick: number): number {
  // 非有限 / 负数 / 小数都不参与取模：坏 tick 回退到子时，别让它产出一个假时辰
  if (!Number.isFinite(tick) || tick < 0 || !Number.isInteger(tick)) return 0
  return Math.floor(tick / TICKS_PER_SHICHEN) % SHICHEN.length
}

export function shichenAt(tick: number): Shichen {
  return { ...SHICHEN[safeIndex(tick)] }
}

export function shichenText(tick: number): string {
  return shichenAt(tick).flavor
}

export function shichenProgress(tick: number): { index: number; remainS: number; text: string } {
  const index = safeIndex(tick)
  const into = Number.isFinite(tick) && tick >= 0 && Number.isInteger(tick)
    ? tick % TICKS_PER_SHICHEN : 0
  const remainS = (TICKS_PER_SHICHEN - into) / TICK_RATE
  return { index, remainS, text: `${index + 1} / ${SHICHEN.length}` }
}
