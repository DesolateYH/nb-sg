/**
 * 入场页页脚的「最后更新」文案（纯函数，node 可测）。
 *
 * 时间来源是 document.lastModified 解析出的毫秒数，即页面文件的最后修改时间，
 * 不是服务端的协议版本号。非有限数、≤0、超出 Date 范围的值都返回 null，
 * 调用方据此整行隐藏。
 */
export function formatUpdatedAt(ms: unknown): string | null {
  if (typeof ms !== 'number' || !Number.isFinite(ms) || ms <= 0) return null
  const d = new Date(ms)
  if (Number.isNaN(d.getTime())) return null
  const pad = (n: number): string => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} `
    + `${pad(d.getHours())}:${pad(d.getMinutes())}`
}
