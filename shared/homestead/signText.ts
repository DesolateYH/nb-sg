/**
 * 家园门牌字（纯派生，家园入口处立的一块牌子）。
 *
 * 主人名先经 sanitizeChat 净化并修剪，再按码点截到 SIGN_NAME_MAX，接上「的家园」。
 * 非字符串或净化后为空，写「无名的家园」。不进协议、不进存档。
 * ⚠ 截断字数 6 与占位文案是 demo 自创。
 */
import { sanitizeChat } from '../protocol'

/** 门牌上名字最多几个码点。⚠ demo 自创 */
export const SIGN_NAME_MAX = 6

export function homesteadSignText(name: unknown): string {
  const clean = typeof name === 'string' ? sanitizeChat(name) : ''
  if (clean.length === 0) return '无名的家园'
  return `${Array.from(clean).slice(0, SIGN_NAME_MAX).join('')}的家园`
}
