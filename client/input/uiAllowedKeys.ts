/**
 * UI 打开时仍放行的键位集合。
 *
 * 内容与 KEY 里那六个开关键一致（chat/cancel/menu/bag/shop/map），
 * 由 tests/uiAllowedKeys.test.ts 钉住与 KEY 的漂移。独立成模块是为了让
 * Keys 的输入闸与任何上层 UI 逻辑共用同一份只读集合，且能在 node 下单测。
 *
 * 不用 Object.freeze(new Set(...))：它只冻住对象属性，Set 内部 [[SetData]]
 * 仍可 add/delete，导出后一处改脏就会放过游戏动作键。这里用冻结数组 +
 * 只读视图实现，写操作直接抛错。
 */

const CODES: readonly string[] = Object.freeze([
  'Enter', // KEY.chat
  'Escape', // KEY.cancel
  'Tab', // KEY.menu
  'F2', // KEY.bag
  'KeyE', // KEY.shop
  'KeyM', // KEY.map
])

function readonlyDenied(): never {
  throw new Error('UI_ALLOWED_KEYS 是只读集合')
}

/** 放行键 → 动作名，文案只在这里写一份。 */
const ACTION_OF: Readonly<Record<string, string>> = Object.freeze({
  Enter: '打开聊天',
  Escape: '取消 / 关闭',
  Tab: '打开菜单',
  F2: '打开背包',
  KeyE: '与 NPC 交易',
  KeyM: '打开世界地图',
})

/** 从每个放行键现算大小写/后缀变体，加上常见原型链键，保证坏键不漏项。 */
export function hostileKeyVariants(): string[] {
  const out = new Set<string>([
    '', 'toString', '__proto__', 'constructor', 'hasOwnProperty', 'valueOf',
  ])
  for (const code of CODES) {
    for (const variant of [code.toLowerCase(), code.toUpperCase(), `${code}X`]) {
      if (!CODES.includes(variant)) out.add(variant)
    }
  }
  return [...out]
}

/** 键表一致性审计：数量、重复、动作名、提示行与坏键守门；无违规返回空数组。 */
export function uiAllowedAudit(): string[] {
  const out: string[] = []
  if (CODES.length !== 6) out.push('放行键数量不是 6')
  if (new Set(CODES).size !== CODES.length) out.push('放行键重复')
  if (UI_ALLOWED_KEYS.size !== CODES.length) out.push('集合尺寸与键数组不符')
  const hints = uiKeyHints()
  if (hints.length !== CODES.length) out.push('提示行数量不符')
  CODES.forEach((code, i) => {
    if (!isUiAllowed(code)) out.push(`${code} 不在放行集合`)
    const action = uiKeyAction(code)
    if (!action) out.push(`${code} 缺动作名`)
    if (hints[i] !== `${code} ${action}`) out.push(`提示行 ${i} 与键表不符`)
  })
  for (const bad of hostileKeyVariants()) {
    if (isUiAllowed(bad)) out.push(`坏键 ${bad} 被放行`)
  }
  return out
}

/** UI 提示行，顺序与 CODES 一致；返回冻结数组，调用方改不动。 */
export function uiKeyHints(): readonly string[] {
  return Object.freeze(CODES.map((code) => `${code} ${ACTION_OF[code] ?? ''}`))
}

/** 给 UI 提示用的动作名；非放行键与坏输入返回 null。 */
export function uiKeyAction(code: unknown): string | null {
  if (!isUiAllowed(code)) return null
  return ACTION_OF[code as string] ?? null
}

/**
 * 坏键码守门：非字符串（包括原型链键、数字、对象）一律不放行。
 * 用数组 includes 查表，不会像对象属性那样命中 Object.prototype。
 */
export function isUiAllowed(code: unknown): boolean {
  return typeof code === 'string' && UI_ALLOWED_KEYS.has(code)
}

export const UI_ALLOWED_KEYS: ReadonlySet<string> = Object.freeze({
  has(code: string): boolean { return CODES.includes(code) },
  get size(): number { return CODES.length },
  values(): IterableIterator<string> { return CODES[Symbol.iterator]() },
  keys(): IterableIterator<string> { return CODES[Symbol.iterator]() },
  entries(): IterableIterator<[string, string]> {
    return (function* gen(): IterableIterator<[string, string]> {
      for (const code of CODES) yield [code, code]
    })()
  },
  forEach(fn: (value: string, value2: string, set: ReadonlySet<string>) => void): void {
    for (const code of CODES) fn(code, code, UI_ALLOWED_KEYS)
  },
  [Symbol.iterator](): IterableIterator<string> { return CODES[Symbol.iterator]() },
  add: readonlyDenied,
  delete: readonlyDenied,
  clear: readonlyDenied,
} as unknown as ReadonlySet<string>)
