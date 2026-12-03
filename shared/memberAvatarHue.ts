/**
 * 成员头像色相（纯派生，给成员头像的底色用）。
 *
 * 用 guildEmblem 导出的 FNV-1a 哈希把成员 id 映到 0..359 的整数色相，同一 id 永远同色。
 * 非字符串或空 id 给 null。不进协议、不进存档。
 */
import { fnv1a } from './guildEmblem'

export function memberAvatarHue(memberId: string): number | null {
  if (typeof memberId !== 'string' || memberId.length === 0) return null
  return fnv1a(memberId) % 360
}
