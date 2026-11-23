/**
 * 稀有天象 —— 四种只在「特定 tick 窗口 + 特定天气」同时满足时才出现的天空异变。
 *
 * 为什么要做：天气是 150 秒短周期，天色是 8 分钟，四季是更长周期，但缺一个「可遇不可求」
 * 的时刻。天象层把四个稀有窗口挂到 tick 上——晴夜的星河、雾日的日晕、雨中的双虹、
 * 扬尘天的血月。它纯派生、不进协议：两端从同一 tick 与同一天气算出同一个天象。
 *
 * ⚠ 四个窗口、周期与文案是 demo 自创（官方无天象系统）。
 */

/** 一轮天象周期 100000 tick = 5000 秒 ≈ 83 分钟。demo 自创 */
export const SKY_PERIOD = 100000

/** 每个天象持续 60 tick = 3 秒。demo 自创 */
export const SKY_DURATION = 60

export interface SkyEvent {
  id: string
  name: string
  weather: string
  startTick: number
  text: string
}

export const SKY_EVENTS: readonly SkyEvent[] = [
  { id: 'star-river', name: '星河', weather: 'clear', startTick: 1000, text: '夜空忽然裂开一道星河，星光落在竹叶上。' },
  { id: 'sun-halo', name: '日晕', weather: 'fog', startTick: 26000, text: '雾中浮起一圈日晕，整片谷地都被染成金色。' },
  { id: 'twin-rainbow', name: '双虹', weather: 'rain', startTick: 51000, text: '雨幕里同时挂出两道虹，溪水都亮了起来。' },
  { id: 'blood-moon', name: '血月', weather: 'dust', startTick: 76000, text: '扬尘遮住月亮，月面透出暗红，精英的影子更长。' },
] as const

export function skyEventAt(tick: number, weather: unknown): SkyEvent | null {
  if (!Number.isFinite(tick) || tick < 0 || !Number.isInteger(tick)) return null
  if (typeof weather !== 'string') return null
  const phase = tick % SKY_PERIOD
  for (const e of SKY_EVENTS) {
    if (e.weather !== weather) continue
    if (phase >= e.startTick && phase < e.startTick + SKY_DURATION) return { ...e }
  }
  return null
}
