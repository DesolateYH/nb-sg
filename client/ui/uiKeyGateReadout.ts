/**
 * UI 挡键闸的**可读读数**：把 `Keys.uiActive` 的开/关与放行键表翻译成
 * 玩家/调试面板能直接摆出来的行与句子。纯函数，不碰 Phaser/DOM。
 *
 * 为什么要单独一层：`Keys` 把「哪些待处理边沿会被丢掉」写成一段命令式代码
 * （开 UI 时删掉非放行键、关 UI 时清空 pressed），上层想解释「刚按下的 D 去哪了」
 * 只能去读那段实现，文案迟早和闸的实际行为对不上。这里从同一份 `UI_ALLOWED`
 * 键表现算，判据与 `Keys.uiActive` 的 setter 逐条对应：
 *   - 打开（uiActive=true）：UI_ALLOWED 键的边沿保留（交给当前界面 consume），
 *     其余游戏键边沿丢弃 —— 对应 setter 里 `if (!UI_ALLOWED.has(code)) pressed.delete(code)`。
 *   - 关闭（uiActive=false）：所有未取走的边沿清空 —— 对应 setter 里 `pressed.clear()`。
 *
 * 键名/动作名沿用 `keyHints.keyLabel` 与 `uiAllowedKeys.uiKeyAction`，不另造词。
 * demo 自创：下面的说明句与「保留/丢弃/清空」三种措辞都是自创文案。
 */
import { KEY } from '../input/Keys'
import { UI_ALLOWED_KEYS, isUiAllowed, uiKeyAction } from '../input/uiAllowedKeys'
import { keyLabel } from './keyHints'

/** 一颗待处理（pressed）边沿在界面开/关时的处置 */
export type PendingFate = 'kept' | 'discarded' | 'cleared'

/** 放行键的一行可读信息 */
export interface UiAllowedRow {
  /** KeyboardEvent.code，如 'Enter' */
  code: string
  /** 键帽显示名，如 'Esc' */
  label: string
  /** 这个键在 UI 里干什么 */
  action: string
}

/** 待处理边沿的一行可读判决 */
export interface PendingRow {
  code: string
  label: string
  fate: PendingFate
  /** 已经拼好的「键帽：处置」一句 */
  text: string
}

/** 只认 true 为「界面打开」；其余一律当关闭（保守，不谎报挡键）。 */
function normActive(uiActive: unknown): boolean {
  return uiActive === true
}

const FATE_TEXT: Readonly<Record<PendingFate, string>> = Object.freeze({
  kept: '保留（交给当前界面处理）',
  discarded: '丢弃（界面挡住的游戏键）',
  cleared: '清空（关界面时统一清掉）',
})

/** UI_ALLOWED 的可读清单：键码 + 键帽 + 动作名，顺序与键表一致。返回冻结数组。 */
export function uiAllowedRows(): readonly UiAllowedRow[] {
  return Object.freeze([...UI_ALLOWED_KEYS].map((code) => Object.freeze({
    code,
    label: keyLabel(code),
    action: uiKeyAction(code) ?? '',
  })))
}

/** 放行键键帽摘要，如 'Enter / Esc / Tab / F2 / E / M'。 */
export function uiAllowedSummary(): string {
  return uiAllowedRows().map((r) => r.label).join(' / ')
}

/** 界面状态的一句说明；非布尔输入返回空串，不摆出误导文案。 */
export function gateStateText(uiActive: unknown): string {
  if (typeof uiActive !== 'boolean') return ''
  return uiActive
    ? '界面已打开：游戏键暂不可用'
    : '界面已关闭：游戏键可用'
}

/**
 * 一颗待处理边沿的处置：
 * - 界面打开：放行键保留、其余（含坏键码）丢弃；
 * - 界面关闭：一律清空（对应 pressed.clear()）；
 * - 非布尔状态退化成关闭。
 */
export function pendingKeyFate(code: unknown, uiActive: unknown): PendingFate {
  if (!normActive(uiActive)) return 'cleared'
  return isUiAllowed(code) ? 'kept' : 'discarded'
}

/** 处置的可读文本；未知处置返回空串。 */
export function pendingFateText(fate: unknown): string {
  if (typeof fate !== 'string' || !Object.prototype.hasOwnProperty.call(FATE_TEXT, fate)) return ''
  return FATE_TEXT[fate as PendingFate]
}

/**
 * 把一组待处理键码拼成可读判决行。非字符串键码无法渲染键帽，跳过；
 * 同一键码重复只出一行（pressed 本身是 Set，每个键只有一颗边沿）。
 * 非数组输入返回空行。返回冻结数组且每行冻结。
 */
export function pendingKeyRows(codes: readonly unknown[], uiActive: unknown): readonly PendingRow[] {
  if (!Array.isArray(codes)) return Object.freeze([])
  const seen = new Set<string>()
  const out: PendingRow[] = []
  for (const code of codes) {
    if (typeof code !== 'string' || seen.has(code)) continue
    seen.add(code)
    const fate = pendingKeyFate(code, uiActive)
    const label = keyLabel(code)
    out.push(Object.freeze({
      code,
      label,
      fate,
      text: `${label || code}：${pendingFateText(fate)}`,
    }))
  }
  return Object.freeze(out)
}

/** 一组待处理边沿里会被丢弃的数量（放行键不计；关闭界面时没有丢弃）。 */
export function discardedCount(codes: readonly unknown[], uiActive: unknown): number {
  return pendingKeyRows(codes, uiActive).filter((r) => r.fate === 'discarded').length
}

/** 一句总说明：状态 + 放行键摘要 + 处置规则；非布尔输入返回空串。 */
export function uiGateExplanation(uiActive: unknown): string {
  if (typeof uiActive !== 'boolean') return ''
  const head = gateStateText(uiActive)
  if (uiActive) {
    return `${head}。放行键 ${uiAllowedSummary()} 的边沿保留，其余游戏键边沿丢弃`
  }
  return `${head}。所有未取走的按键边沿清空`
}

/**
 * 窄审计：只读核对本读数层的边沿判据与 `Keys.uiActive` setter 是否逐条对应。
 * 只覆盖三类确定情形，不构造、不触碰 null / 代理 / hostile 输入：
 *   1. 放行键：开界面时保留、关界面时清空 —— 对应 setter 的
 *      `if (!UI_ALLOWED.has(code)) pressed.delete(code)` 与 `pressed.clear()`；
 *   2. 一个明确的游戏键：开界面时丢弃（对应非放行边沿被删）；
 *   3. 放行键集锚定到真实 `UI_ALLOWED_KEYS` 导出与 KEY 的六个 UI 开关键，
 *      少一个（被移除）或多一个都会报出。
 *
 * `allowed` 可传入待核对的候选集合，默认就是真实导出；违规返回可读清单，
 * 空数组表示一致。
 */
export function uiKeyGateAudit(
  allowed: ReadonlySet<string> = UI_ALLOWED_KEYS,
): string[] {
  const out: string[] = []
  // (1) 放行键：开→保留、关→清空
  for (const code of allowed) {
    if (pendingKeyFate(code, true) !== 'kept') out.push(`${code}：打开时应保留`)
    if (pendingKeyFate(code, false) !== 'cleared') out.push(`${code}：关闭时应清空`)
  }
  // (2) 明确的游戏键（金创药 D）：开→丢弃
  const gameKey = KEY.useMedicine
  if (allowed.has(gameKey)) {
    out.push(`${gameKey}：不应落在放行集合`)
  } else if (pendingKeyFate(gameKey, true) !== 'discarded') {
    out.push(`${gameKey}：打开时应丢弃`)
  }
  // (3) 锚定：候选集合须等于真实导出，且 KEY 的六个开关键一个都不能少
  if (allowed.size !== UI_ALLOWED_KEYS.size || [...allowed].some((c) => !UI_ALLOWED_KEYS.has(c))) {
    out.push('放行键集与 UI_ALLOWED_KEYS 不符')
  }
  for (const code of [KEY.chat, KEY.cancel, KEY.menu, KEY.bag, KEY.shop, KEY.map]) {
    if (!allowed.has(code)) out.push(`${code}：不在放行集合`)
  }
  return out
}
