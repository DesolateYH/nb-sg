/**
 * 隐藏彩蛋 —— 四处「天气 + 时辰 + 地点」三条件同时满足才现身的隐藏景。
 *
 * 为什么要做：探索任务大多是「走到某处」，彩蛋给「在特定时候回到特定地方」一个理由。
 * 四带各藏一处，条件从 tick 现算的天气与时辰加上坐标得出——三者都已存在于快照，
 * 不需要新增世界状态、不进协议、不进存档。揭示过的 id 由外部 seen 列表传入，
 * 与探索进度同一口径。
 *
 * ⚠ 四处彩蛋的条件与文案是 demo 自创（官方无彩蛋系统）。
 */
import { landmarkOf, landmarkPos } from './landmarks'

/** 站在地标多近算「到了」。demo 自创：400px，比一个屏幕略大 */
export const EGG_RADIUS = 400

export interface EasterEgg {
  id: string
  landmarkId: string
  weather: string
  shichen: string
  name: string
  revealText: string
  hint: string
}

export const EGGS: readonly EasterEgg[] = [
  { id: 'egg-moonlit', landmarkId: 'lm-wangzhu', weather: 'clear', shichen: '子时', name: '月下竹影', revealText: '子夜无云，月光把竹影投在望竹台上，像一幅没人见过的画。', hint: '有人说，晴夜里望竹台的竹影会自己作画。' },
  { id: 'egg-mist', landmarkId: 'lm-tingxi', weather: 'fog', shichen: '卯时', name: '雾中亭', revealText: '晨雾漫过听溪亭，水声从四面来，亭子像浮在云上。', hint: '起雾的清晨，听溪亭会浮起来。' },
  { id: 'egg-rain', landmarkId: 'lm-canbei', weather: 'rain', shichen: '酉时', name: '雨读碑', revealText: '细雨打湿残碑，苔痕下的「守」字忽然清晰了几分。', hint: '下雨的黄昏，残碑林的字会显出来。' },
  { id: 'egg-dust', landmarkId: 'lm-luanshi', weather: 'dust', shichen: '午时', name: '石阵扬尘', revealText: '正午扬尘卷过乱石阵，巨石的影子一齐转向谷壁。', hint: '扬尘的正午，乱石阵的石头会一起转身。' },
] as const

const BY_ID = new Map<string, EasterEgg>(EGGS.map((e) => [e.id, e]))

export interface EggCtx {
  x: number
  y: number
  weather: string
  shichen: string
  seen: readonly string[] | null
}

function atLandmark(egg: EasterEgg, x: number, y: number): boolean {
  const l = landmarkOf(egg.landmarkId)
  if (!l) return false
  const p = landmarkPos(l)
  return Math.hypot(x - p.x, y - p.y) <= EGG_RADIUS
}

function seenSet(seen: unknown): Set<string> {
  const out = new Set<string>()
  if (!Array.isArray(seen)) return out
  const real = new Set<string>(EGGS.map((e) => e.id))
  for (const id of seen) if (typeof id === 'string' && real.has(id)) out.add(id)
  return out
}

export function eggRevealed(id: unknown, ctx: EggCtx | null | undefined): boolean {
  if (typeof id !== 'string') return false
  const egg = BY_ID.get(id)
  if (!egg || !ctx) return false
  if (!Number.isFinite(ctx.x) || !Number.isFinite(ctx.y)) return false
  if (ctx.weather !== egg.weather || ctx.shichen !== egg.shichen) return false
  if (seenSet(ctx.seen).has(id)) return false
  return atLandmark(egg, ctx.x, ctx.y)
}

export function revealedEggs(ctx: EggCtx | null | undefined): EasterEgg[] {
  return EGGS.filter((e) => eggRevealed(e.id, ctx)).map((e) => ({ ...e }))
}

export function eggHint(seen: unknown): string {
  const set = seenSet(seen)
  const next = EGGS.find((e) => !set.has(e.id))
  return next ? next.hint : ''
}
