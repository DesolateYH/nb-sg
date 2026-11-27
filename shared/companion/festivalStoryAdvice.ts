/**
 * 节日来历读数：复用 festivalStory 的展示名，未知 id 退空串。
 */
import { festivalStory } from '../world/festivalStory'

export function festivalStoryAdvice(id: unknown): string {
  if (typeof id !== 'string') return ''
  return festivalStory(id)?.name ?? ''
}
