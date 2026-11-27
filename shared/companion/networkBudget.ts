/**
 * 输入包预算：按秒数估算客户端会发多少个输入帧与多少字节。
 * ⚠ 每帧 64 字节 demo 自创。
 */
import { INPUT_SEND_MS } from '../constants'

export function networkBudget(seconds: unknown) {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) return { packets: 0, bytes: 0 }
  const packets = Math.floor(seconds * 1000 / INPUT_SEND_MS)
  if (!Number.isSafeInteger(packets)) return { packets: 0, bytes: 0 }
  const bytes = packets * 64
  // packets 是安全整数不代表乘完仍是：逼近 MAX_SAFE 时字节数丢精度。
  return Number.isSafeInteger(bytes) ? { packets, bytes } : { packets: 0, bytes: 0 }
}
