/**
 * 世界编年史 —— 巴郡东郊的背景故事分四章讲，按探索里程碑逐章解锁。
 *
 * 为什么要做：README 只有一句「巴郡东郊」的设定，四带、六精英、九驿站在玩家眼里
 * 是凭空出现的。编年史把「为什么这里叫幽篁里 / 汉阙为什么断 / 乱石岗的精英在守什么」
 * 串成一条可读的线，让探索有叙事回报。全部从玩家已有的 level / kills / visited
 * 现算，解锁判据不另存状态、不进协议、不进存档（换机重登仍按里程碑复算）。
 *
 * ⚠ 全部章节标题、正文、门槛是 demo 自创（官方无世界史考据）。
 */
import { WAYSTATIONS } from '../waystation'

export interface ChronicleProgress {
  visitedWaystations: readonly string[] | null
  kills: number
  level: number
}

export interface ChronicleChapter {
  id: string
  title: string
  text: string
}

interface ChapterDef extends ChronicleChapter {
  needVisits: number
  needKills: number
  needLevel: number
}

const CHAPTERS: readonly ChapterDef[] = [
  {
    id: 'arrival', title: '卷一·入谷',
    text: '汉末巴郡，东郊有谷。谷口两间茅屋，货郎与铁匠在此谋生，往来旅人歇脚便称这里为中心村。',
    needVisits: 0, needKills: 0, needLevel: 1,
  },
  {
    id: 'bamboo', title: '卷二·竹海',
    text: '村东竹海名幽篁里，风过成浪。青蛇盘枝，猕猴跃林——山民说竹根深处有笋王，百年才出一次。',
    needVisits: 1, needKills: 5, needLevel: 3,
  },
  {
    id: 'ruins', title: '卷三·断阙',
    text: '再往外的旧垣墟，断墙与汉阙埋在荒草里。碑字漫漶，只余「守」字可辨——似乎有人在此守过什么。',
    needVisits: 2, needKills: 30, needLevel: 8,
  },
  {
    id: 'scree', title: '卷四·崩石',
    text: '谷壁脚下的崩石原，赤铁矿泛红，六只精英贴壁而立。它们守的并非矿脉，而是矿下那条通往谷外的旧道。',
    needVisits: 3, needKills: 80, needLevel: 16,
  },
] as const

function safeVisits(v: readonly string[] | null | undefined): number {
  if (!Array.isArray(v)) return 0
  const real = new Set<string>(WAYSTATIONS.map((w) => w.id))
  const seen = new Set<string>()
  for (const id of v) if (typeof id === 'string' && real.has(id)) seen.add(id)
  return seen.size
}

function num(v: number): number {
  return Number.isFinite(v) && v > 0 ? v : 0
}

/** 坏等级按「新手 1 级」处理：宁可多解锁免费的第一章，也不让玩家看不到任何内容 */
function levelOf(v: number): number {
  return Number.isFinite(v) && v >= 1 ? v : 1
}

function met(c: ChapterDef, prog: ChronicleProgress | null | undefined): boolean {
  // 没有进度输入（null/undefined）不解锁任何章节：这是「无玩家」状态，不是「新手」
  if (!prog) return false
  return safeVisits(prog.visitedWaystations) >= c.needVisits
    && num(prog.kills) >= c.needKills
    && levelOf(prog.level) >= c.needLevel
}

export function chronicleOf(prog: ChronicleProgress | null | undefined): ChronicleChapter[] {
  return CHAPTERS.filter((c) => met(c, prog)).map((c) => ({ id: c.id, title: c.title, text: c.text }))
}

export function chronicleNext(prog: ChronicleProgress | null | undefined): ChronicleChapter | null {
  const next = CHAPTERS.find((c) => !met(c, prog))
  return next ? { id: next.id, title: next.title, text: next.text } : null
}

export function chronicleCount(prog: ChronicleProgress | null | undefined): {
  unlocked: number; total: number; text: string
} {
  const unlocked = CHAPTERS.filter((c) => met(c, prog)).length
  const total = CHAPTERS.length
  return { unlocked, total, text: `${unlocked} / ${total}` }
}
