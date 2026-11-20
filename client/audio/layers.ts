/**
 * 分层增益。**demo 自创**：音色表里每个音都由几层叠成（接触声 + 身体/尾巴）。
 * 市面游戏的做法是「轻一下只有接触声，重一下才把整叠带出来」—— 同一个 hit
 * 音，蹭一下和实打实砸中不该是一个厚度。这里只算每层该有的增益倍数，
 * 不碰 Web Audio。
 */
import { SFX, type SfxId } from './sfx'

/**
 * 按强度给出各层的最终增益。
 *
 * 第一层是接触声，任何强度都听得到（0.7 起）；后续层从 0 长到原值，
 * 于是「轻击薄、重击厚」。强度非有限时退化为满强度，未知 id（含原型链键）
 * 退化为空数组，不等于把函数或对象当声部表用。
 */
export function layerGains(id: SfxId, intensity: number): number[] {
  if (!Object.prototype.hasOwnProperty.call(SFX, id)) return []
  const t = Number.isFinite(intensity) ? Math.max(0, Math.min(1, intensity)) : 1
  return SFX[id].map((v, i) => {
    const scale = i === 0 ? 0.7 + 0.3 * t : t
    const gain = v.gain * scale
    return Number.isFinite(gain) ? Math.max(0, Math.min(1, gain)) : v.gain
  })
}
