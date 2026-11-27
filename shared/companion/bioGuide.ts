/**
 * NPC 小传的展示名，复用 world/npcBiography。
 */
import { bioOf } from '../world/npcBiography'

export function bioGuide(id: unknown): string {
  if (typeof id !== 'string') return ''
  return bioOf(id)?.name ?? ''
}
