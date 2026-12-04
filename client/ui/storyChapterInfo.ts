import { STORY_CHAPTERS } from '../../shared/storyQuest'
import { chapterRewardLine } from '../../shared/storyChapterRewardLine'

/**
 * 悬赏页顶部「主线章节」的逐章奖励行。每章一行，顺序与 STORY_CHAPTERS 一致。
 *
 * claimed 是 GameScene 内存里的已领主线 id（只在内存，见 storyQuestHud）。
 * 非数组时 chapterRewardLine 会把它当作没领过，不需要在这里再守一次。
 */
export function storyChapterRewardLines(claimed: unknown): string[] {
  const list: readonly unknown[] = Array.isArray(claimed) ? claimed : []
  return STORY_CHAPTERS.map((c) => chapterRewardLine(c.id, list)!.text)
}
