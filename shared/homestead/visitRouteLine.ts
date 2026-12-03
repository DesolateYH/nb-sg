/**
 * 串门路线一行（纯派生，好友列表顶部的概览）。
 *
 * 路线已由 visitRoute 按繁荣度排好，首位即最兴旺的一户。没有可串门的家园给空串。
 * 不进协议、不进存档。文案措辞是 demo 自创。
 */
import type { VisitStop } from './visitRoute'

export function visitRouteLine(route: VisitStop[] | null | undefined): string {
  if (!Array.isArray(route) || route.length === 0) return ''
  return `可串门 ${route.length} 户，最兴旺的繁荣度 ${route[0].prosperity}`
}
