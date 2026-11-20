/**
 * 主线任务图的依赖解析。纯函数；不进协议/存档。
 *
 * 任务定义在 storyQuest.ts。这一层只回答三个问题：
 *  1. 这一步的前置是什么、现在解锁了没有；
 *  2. 给定已完成的集合，下一步能接哪几步（菱形会返回两支）；
 *  3. 全链/某章的拓扑序，供 UI 按「故事顺序」而不是书写顺序列。
 *
 * `completed` 来自客户端内存，是外部输入：可能是 null、字符串、含脏值。
 * 统一收成「字符串 id 的集合」再判，不对调用方抛异常。
 */

import { STORY_QUESTS, storyQuestOf, type StoryQuestId } from './storyQuest'

/** 完成集合净化：只有字符串算数，重复 id 自然被 Set 吃掉 */
function completedSet(completed: unknown): Set<string> {
  return new Set(Array.isArray(completed) ? completed.filter((v): v is string => typeof v === 'string') : [])
}

/** 这一步的前置。未知任务/坏 id 返回空数组（新数组，不暴露内部引用） */
export function storyPrerequisitesOf(id: unknown): readonly StoryQuestId[] {
  const def = storyQuestOf(id)
  return def ? [...def.requires] : []
}

/**
 * 解锁判据：全部前置都已完成。章首（无前置）恒解锁；未知任务永加锁——
 * 「查不到的任务」不能因为前置为空就被当成可接，那会让脏数据显示成一条任务。
 */
export function storyUnlocked(id: unknown, completed: readonly unknown[]): boolean {
  const def = storyQuestOf(id)
  if (!def) return false
  const seen = completedSet(completed)
  return def.requires.every((req) => seen.has(req))
}

/**
 * 可接前沿：已解锁、且自己还没完成的任务。按 STORY_QUESTS 的书写顺序返回，
 * 两支并行时保持「驱猴在前、献笋在后」——UI 不需要再排一次。
 */
export function storyNextQuests(completed: readonly unknown[]): StoryQuestId[] {
  const seen = completedSet(completed)
  return STORY_QUESTS.filter((q) => !seen.has(q.id) && q.requires.every((req) => seen.has(req)))
    .map((q) => q.id)
}

/**
 * 全链拓扑序（Kahn）。同层按声明顺序出队，结果与遍历/Map 的实现细节无关。
 * 数据本身无环；万一将来有人写出环，剩余节点按顺序补在尾部而不是死循环——
 * 这就是「不 hang」的兜底。
 */
export function storyChainOrder(): StoryQuestId[] {
  const ids = STORY_QUESTS.map((q) => q.id)
  const indeg = new Map(ids.map((id) => [id, 0]))
  for (const q of STORY_QUESTS) {
    for (const req of q.requires) {
      if (indeg.has(req) && indeg.has(q.id)) indeg.set(q.id, (indeg.get(q.id) ?? 0) + 1)
    }
  }
  const queue = ids.filter((id) => (indeg.get(id) ?? 0) === 0)
  const out: StoryQuestId[] = []
  while (queue.length > 0) {
    const id = queue.shift()!
    out.push(id)
    indeg.delete(id)
    for (const q of STORY_QUESTS) {
      if (!q.requires.includes(id)) continue
      const left = (indeg.get(q.id) ?? 0) - 1
      if (left <= 0 && indeg.has(q.id)) {
        indeg.set(q.id, 0)
        queue.push(q.id)
      } else {
        indeg.set(q.id, left)
      }
    }
  }
  // 环里的节点不会进过 queue；按声明顺序补上，保证「不多不少正好这些 id」
  for (const id of ids) if (!out.includes(id)) out.push(id)
  return out
}

/** 某章的拓扑序。未知章节/坏输入返回空数组 */
export function storyChapterOrder(chapter: unknown): StoryQuestId[] {
  if (typeof chapter !== 'string') return []
  const inChapter = new Set(
    STORY_QUESTS.filter((q) => q.chapter === chapter).map((q) => q.id),
  )
  if (inChapter.size === 0) return []
  return storyChainOrder().filter((id) => inChapter.has(id))
}

/** 全通判据：每一条都在完成集合里 */
export function storyAllDone(completed: readonly unknown[]): boolean {
  const seen = completedSet(completed)
  return STORY_QUESTS.every((q) => seen.has(q.id))
}
