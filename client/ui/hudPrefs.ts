/**
 * HUD 显示开关的**本机偏好**：纯解析 / 序列化，不碰 DOM，可在 node 单测。
 *
 * 为什么要单独一份而不是塞进 settings.ts 的 Settings：设置页那三项（音量 /
 * 小地图 / 震动）是「装上了才发现该关」的，而这三项是**信息密度**开关 ——
 * 老玩家嫌 HUD 吵可以挨个关掉，新手默认全开。分两份存的原因和 guide 一样：
 * 一份是音频/画面偏好，一份是「屏幕上要显示什么」，各自演进不互相作废。
 *
 * 和 settings.ts / guide.ts 同一条宽容规矩：localStorage 用户能改，坏 JSON
 * 不该白屏；加一项不该让老存档作废。所以逐字段校验、只认真布尔、多余丢掉。
 */
export interface HudPrefs {
  /** 显示伤害统计面板（见 damageStats.ts） */
  showDamage: boolean
  /**
   * 显示队伍血条（见 partyHud.ts）。showParty 暂无消费方，已从设置页移除；
   * 解析键保留，避免破坏已保存的设置。
   */
  showParty: boolean
  /** 显示帧率计数器 */
  showFps: boolean
}

export const DEFAULT_HUD_PREFS: HudPrefs = {
  showDamage: true,
  showParty: true,
  showFps: false,
}

/** 只认真正的布尔；字符串 "false" 是真值，照收会让开关一直开 */
const bool = (v: unknown, def: boolean): boolean =>
  typeof v === 'boolean' ? v : def

export function parseHudPrefs(raw: string | null): HudPrefs {
  if (raw === null) return { ...DEFAULT_HUD_PREFS }
  let v: unknown
  try {
    v = JSON.parse(raw)
  } catch {
    return { ...DEFAULT_HUD_PREFS }
  }
  if (typeof v !== 'object' || v === null || Array.isArray(v)) {
    return { ...DEFAULT_HUD_PREFS }
  }
  const o = v as Record<string, unknown>
  return {
    showDamage: bool(o.showDamage, DEFAULT_HUD_PREFS.showDamage),
    showParty: bool(o.showParty, DEFAULT_HUD_PREFS.showParty),
    showFps: bool(o.showFps, DEFAULT_HUD_PREFS.showFps),
  }
}

export function serializeHudPrefs(p: HudPrefs): string {
  return JSON.stringify(p)
}

export const HUD_PREFS_KEY = 'sg_hud_prefs'

/** 改一项，返回新对象；未知键原样给副本，不让设置页写进表外的字段 */
export function setHudPref(p: HudPrefs, key: keyof HudPrefs, on: boolean): HudPrefs {
  const out: HudPrefs = { ...p }
  if (Object.prototype.hasOwnProperty.call(DEFAULT_HUD_PREFS, key)) out[key] = on
  return out
}

/**
 * 某一项开关要不要显示。不是本表里的键（含 toString 之类原型链键）一律 false；
 * 坏对象 / 非布尔值回落到默认值，和 parseHudPrefs 同一条规矩。
 */
export function hudPrefVisible(p: HudPrefs, key: keyof HudPrefs): boolean {
  if (!Object.prototype.hasOwnProperty.call(DEFAULT_HUD_PREFS, key)) return false
  const v = p && typeof p === 'object' ? (p as unknown as Record<string, unknown>)[key] : undefined
  return typeof v === 'boolean' ? v : DEFAULT_HUD_PREFS[key]
}

/** 从 localStorage 读。隐私模式下 localStorage 会抛，所以整段包起来 */
export function loadHudPrefs(): HudPrefs {
  try {
    return parseHudPrefs(localStorage.getItem(HUD_PREFS_KEY))
  } catch {
    return { ...DEFAULT_HUD_PREFS }
  }
}

export function saveHudPrefs(p: HudPrefs): void {
  try {
    localStorage.setItem(HUD_PREFS_KEY, serializeHudPrefs(p))
  } catch {
    // 存不上就算了，和 settings.ts 同一个理由：设置存不下是小事
  }
}
