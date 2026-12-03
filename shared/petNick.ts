/**
 * 宠物昵称净化：玩家可自取的名字，显示前统一收窄。
 *
 * 剔除控制字符与双向控制符，首尾空白去掉、中间空白折成一个空格，按码点截断
 * （不切断代理对）。清洗后为空、或输入不是字符串时，回落为该灵兽的默认名。
 * 长度上限 **demo 自创**。纯函数，不进协议、不进存档。
 * 计划调用方：宠物改名弹窗的确认前预览与 newPetInstance 的昵称入口（尚未接线）。
 */
import { PET_SPECIES, isPetId } from './pet'

/** 昵称最多保留的码点数。demo 自创 */
export const PET_NICK_MAX = 8

/**
 * 不可见的格式字符，按码点判断：零宽字符 U+200B..U+200F、
 * 双向嵌入/覆盖 U+202A..U+202E、双向隔离 U+2066..U+2069、BOM U+FEFF。
 */
function isInvisibleCp(cp: number): boolean {
  return (cp >= 0x200b && cp <= 0x200f)
    || (cp >= 0x202a && cp <= 0x202e)
    || (cp >= 0x2066 && cp <= 0x2069)
    || cp === 0xfeff
}

/** 净化昵称。未知灵兽 id 且昵称无效时返回空串，不抛错 */
export function cleanPetNick(raw: unknown, id: unknown): string {
  const fallback = isPetId(id) ? PET_SPECIES[id].name : ''
  if (typeof raw !== 'string') return fallback
  const s = raw
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, '')
    .split('')
    .filter((ch) => !isInvisibleCp(ch.codePointAt(0) ?? 0))
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
  if (s.length === 0) return fallback
  return Array.from(s).slice(0, PET_NICK_MAX).join('')
}
