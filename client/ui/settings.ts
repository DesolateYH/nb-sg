import { DEFAULT_VOLUME, clampVolume } from '../audio/sfx'

/**
 * 玩家设置。
 *
 * 三项都是「装上了才发现必须能关」的东西：音效上一轮加进来，默认出声而没有
 * 静音开关；小地图占着右上角一块，小窗口下挺挤；摄像机缩放固定 1，
 * 而 RESIZE 模式下窗口越大看到的世界越多，大屏玩家的人物小得像颗豆子。
 *
 * **解析必须容错。** localStorage 是用户能直接改的，一段坏 JSON 不该让游戏
 * 白屏；加一项新设置也不该让老玩家的存档整个作废。所以逐字段取、逐字段夹，
 * 缺的补默认值、多的丢掉、类型不对的当没存过。
 */

export const SETTINGS_KEY = 'sg_settings'

export interface Settings {
  volume: number
  minimap: boolean
  /** 被打时的屏幕震动。晕动症友好开关，也是长时间挂机时最先想关掉的东西 */
  shake: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  volume: DEFAULT_VOLUME,
  minimap: true,
  shake: true,
}

/**
 * 全屏支持吗。
 *
 * **iPhone 上的 Safari 不支持**（iPad 支持），所以这一项要能藏起来——
 * 摆一颗按下去什么都不发生的按钮比没有这颗按钮糟。
 * 检测放在这里而不是散在 UI 里，是为了「支不支持」只有一处说法。
 */
export function fullscreenSupported(): boolean {
  return typeof document !== 'undefined' && document.fullscreenEnabled === true
}

/**
 * ⚠ 这里**没有「画面缩放」**，试过之后拿掉的。
 *
 * `camera.setZoom()` 会把 scrollFactor 0 的对象一起缩放：zoom 1.5 时 HUD 面板、
 * 技能栏、小地图全被推出可视区（截图验过）。要修得给 UI 单独一台摄像机、
 * 或者给每个屏幕空间对象套一层 1/zoom 的反变换——而 UI 的排版是上一轮
 * 三十轮画面工作里逐像素调出来的，为一个缩放滑块去动它不划算。
 * 真要做的话是一整轮的工作量，不是一个设置项。
 */

/** raw 是 localStorage 里那个字符串（没存过就是 null） */
export function parseSettings(raw: string | null): Settings {
  if (raw === null) return { ...DEFAULT_SETTINGS }
  let v: unknown
  try {
    v = JSON.parse(raw)
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return { ...DEFAULT_SETTINGS }
  const o = v as Record<string, unknown>
  return {
    // 音量走 clampVolume，和音频那侧同一条规则，不在这儿写第二份
    volume: typeof o.volume === 'number' ? clampVolume(o.volume) : DEFAULT_SETTINGS.volume,
    // 只认真正的布尔。`"false"` 这个字符串是真值，照收的话开关会一直开着
    minimap: typeof o.minimap === 'boolean' ? o.minimap : DEFAULT_SETTINGS.minimap,
    shake: typeof o.shake === 'boolean' ? o.shake : DEFAULT_SETTINGS.shake,
  }
}

export function serializeSettings(s: Settings): string {
  return JSON.stringify(s)
}

/** 从 localStorage 读。**隐私模式下 localStorage 会抛**，所以整段包起来 */
export function loadSettings(): Settings {
  try {
    return parseSettings(localStorage.getItem(SETTINGS_KEY))
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export function saveSettings(s: Settings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, serializeSettings(s))
  } catch {
    // 存不上就算了。设置存不下来是小事，为它中断游戏是大事
  }
}
