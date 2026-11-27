/**
 * 下一招解锁读数：下一槽技能还差几级、叫什么。
 * 复用 classes 的招式表；⚠ 文案 demo 自创。
 */
import { CLASSES, isClassId } from '../classes'

export interface NextUnlock { slot: number; name: string; level: number; remain: number }

/** 未知职业 / 坏等级 / 已学全返回 null */
export function nextUnlock(cls: unknown, level: unknown): NextUnlock | null {
  if (!isClassId(cls)) return null
  if (!Number.isSafeInteger(level) || (level as number) < 1) return null
  const moves = CLASSES[cls].moves
  for (let i = 0; i < moves.length; i++) {
    const m = moves[i]
    if (m.level > (level as number)) return { slot: i, name: m.name, level: m.level, remain: m.level - (level as number) }
  }
  return null
}

export function nextUnlockText(cls: unknown, level: unknown): string {
  const u = nextUnlock(cls, level)
  return u ? `再升 ${u.remain} 级解锁「${u.name}」` : '当前职业技能已学全'
}
