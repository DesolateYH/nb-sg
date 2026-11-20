/**
 * 主线剧情任务链。
 *
 * 这个 demo 有悬赏（重复任务）、打造、商店、组队、切磋、传送、采集、成就，
 * 唯独没有一句「故事」：玩家打怪、跑图、交差，但不知道自己为什么在这里。
 * 主线把已有的系统串成一条**能读出来的路线**——先从村口听见风声，再清竹林、
 * 接第一张悬赏，然后踏勘溪谷、和猴子与竹笋打交道，最后在古迹残碑前收尾。
 *
 * 设计取舍（和 achievement.ts 同一套论证）：
 *  - **整套是纯数据 + 纯派生函数**，不进协议、不进存档。判据全部来自客户端
 *    已经有的东西（等级、战绩、踏勘过的驿站、背包、对话过的 NPC），因此两端
 *    各算各的，和「属性从 level 现算」「成就从战绩现算」是同一条路。
 *  - 代价：没有「接到第几步 / 和谁说过话」的服务端记录。换台机器重登时
 *    「对话过谁」「任务领奖标记」不在存档里——那是 schema 改动（tier 4），
 *    本轮只做能落地的纯数据层，见根目录 DEFERRED.md。
 *  - 链是 DAG 不是一条直线：第二章从「踏勘溪谷」分出「驱猴」与「献笋」两支，
 *    两支都完成才进第三章。直线链读起来像打卡，分叉才像"这一步有两种走法"。
 *
 * ⚠ 剧情文本、任务名、奖励数值**全是 demo 自创**。QQ三国官方只给了「巴郡东郊
 * 有黄巾余党」这个背景，没有这里的 NPC 对白、任务链或奖励表；怪物数值本来就
 * 是 demo 自创的（见 mobs.ts），奖励的量级照「一趟悬赏约 100 五铢 / 80 经验」
 * 往下压——主线是引导，不是取代打怪与悬赏。
 */

export type StoryChapterId = 'feng-sheng' | 'xi-gu' | 'gu-ji'

export type StoryQuestId =
  | 'cun-kou-feng-sheng'
  | 'zhu-lin-qing-she'
  | 'xuan-shang-gao-shi'
  | 'xi-gu-nan-yuan'
  | 'mi-hou-rao-ren'
  | 'zhu-sun-xian-liang'
  | 'gu-ji-can-bei'
  | 'hong-diao-zhi-wei'
  | 'can-bei-zhi-mi'

export type StoryObjectiveType = 'kill' | 'collect' | 'talk' | 'explore'

/** 目标。`target` 是既有 id 空间里的一个：怪种 / 采集物 / NPC / 驿站 */
export interface StoryObjective {
  type: StoryObjectiveType
  target: string
  need: number
}

/** 阶段奖励。item 可选，用的是现存道具 id，不引入新道具 */
export interface StoryReward {
  wuzhu: number
  exp: number
  item?: string
}

export interface StoryQuestDef {
  id: StoryQuestId
  chapter: StoryChapterId
  title: string
  /** 接任务时的旁白，逐句。UI 一行行念，不拼成一坨 */
  lines: readonly string[]
  objective: StoryObjective
  /** 前置任务。空 = 章首；多个 = 全部完成才解锁 */
  requires: readonly StoryQuestId[]
  reward: StoryReward
  /** 一句「现在该去哪」，任务栏与引导条共用 */
  hint: string
}

export interface StoryChapterDef {
  id: StoryChapterId
  name: string
  /** 一句话副标题，章节开场用 */
  subtitle: string
  /** 章节顺序，小在前 */
  order: number
}

/** 三章。order 与书写顺序无关，UI 排序只认 order */
export const STORY_CHAPTERS: readonly StoryChapterDef[] = [
  { id: 'feng-sheng', name: '村口风声', subtitle: '黄巾余党流窜到巴郡东郊，村口人心惶惶。', order: 1 },
  { id: 'xi-gu', name: '溪谷足迹', subtitle: '脚印往溪谷去了，那里有新翻的土。', order: 2 },
  { id: 'gu-ji', name: '古迹残碑', subtitle: '溪谷尽头是古迹，残碑上刻着他们藏东西的地方。', order: 3 },
]

/**
 * 九步。依赖是菱形：4 → {5, 6} → 7；其余线性。
 *
 * 目标对象全部是既有 id：
 *  - kill：MOBS 的 type（zhuyeqing / xiaomihou / hongdiao）
 *  - collect：采集物 id（zhusun），背包里现成的那四样之一
 *  - talk：NPC id（huolang / xuanshangpai）
 *  - explore：WAYSTATIONS 的 id（xigu1 / guji1）
 */
export const STORY_QUESTS: readonly StoryQuestDef[] = [
  {
    id: 'cun-kou-feng-sheng', chapter: 'feng-sheng', title: '村口风声',
    lines: ['邴老四把摊子往村口挪了半步，压着嗓子说：', '「最近南边来了几拨生人，见人就问古迹在哪。」'],
    objective: { type: 'talk', target: 'huolang', need: 1 },
    requires: [], reward: { wuzhu: 20, exp: 30 },
    hint: '去村北货郎摊，和邴老四搭话',
  },
  {
    id: 'zhu-lin-qing-she', chapter: 'feng-sheng', title: '竹林青蛇',
    lines: ['「先别管古迹。」邴老四指指西边竹林，', '「那儿的竹叶青这两天见人就咬，把路都堵了。」'],
    objective: { type: 'kill', target: 'zhuyeqing', need: 5 },
    requires: ['cun-kou-feng-sheng'], reward: { wuzhu: 80, exp: 60 },
    hint: '去西侧竹林，赶走 5 条竹叶青',
  },
  {
    id: 'xuan-shang-gao-shi', chapter: 'feng-sheng', title: '木牌告示',
    lines: ['村西的悬赏木牌换了张新告示，纸角还翘着。', '「生人出没的路段，都记在上头了。」'],
    objective: { type: 'talk', target: 'xuanshangpai', need: 1 },
    requires: ['zhu-lin-qing-she'], reward: { wuzhu: 100, exp: 80 },
    hint: '去村西悬赏木牌，看看新告示',
  },
  {
    id: 'xi-gu-nan-yuan', chapter: 'xi-gu', title: '溪谷南缘',
    lines: ['告示上画着往溪谷去的脚程。', '先找到溪谷西北那座驿站，路才算认下。'],
    objective: { type: 'explore', target: 'xigu1', need: 1 },
    requires: ['xuan-shang-gao-shi'], reward: { wuzhu: 140, exp: 110 },
    hint: '打开地图，踏勘溪谷西北驿',
  },
  {
    id: 'mi-hou-rao-ren', chapter: 'xi-gu', title: '猕猴扰人',
    lines: ['驿站旁的小猕猴把行囊翻了个底朝天。', '「赶走六只，这一路才走得踏实。」'],
    objective: { type: 'kill', target: 'xiaomihou', need: 6 },
    requires: ['xi-gu-nan-yuan'], reward: { wuzhu: 180, exp: 150 },
    hint: '在溪谷赶走 6 只小猕猴',
  },
  {
    id: 'zhu-sun-xian-liang', chapter: 'xi-gu', title: '竹笋献粮',
    lines: ['邴老四托你带八份竹笋回村——', '「生人屯粮，村里也得有存粮。」'],
    objective: { type: 'collect', target: 'zhusun', need: 8 },
    requires: ['xi-gu-nan-yuan'], reward: { wuzhu: 170, exp: 140 },
    hint: '采 8 份竹笋带回村',
  },
  {
    id: 'gu-ji-can-bei', chapter: 'gu-ji', title: '古迹残碑',
    lines: ['两条线索都指同一处：古迹西北角那块残碑。', '碑上刻的字被人凿过，只剩半行。'],
    objective: { type: 'explore', target: 'guji1', need: 1 },
    requires: ['mi-hou-rao-ren', 'zhu-sun-xian-liang'], reward: { wuzhu: 240, exp: 200 },
    hint: '打开地图，踏勘古迹西北驿',
  },
  {
    id: 'hong-diao-zhi-wei', chapter: 'gu-ji', title: '红貂之尾',
    lines: ['残碑边上蹲着几只红貂，毛色和告示上画的一模一样。', '「赶走四只，碑就露出来了。」'],
    objective: { type: 'kill', target: 'hongdiao', need: 4 },
    requires: ['gu-ji-can-bei'], reward: { wuzhu: 300, exp: 260 },
    hint: '在古迹赶走 4 只红貂',
  },
  {
    id: 'can-bei-zhi-mi', chapter: 'gu-ji', title: '残碑之秘',
    lines: ['碑文补全了：生人不是过路的，是来挖一批旧军资的。', '回村把这半行字交给邴老四，他给出了个回城符当谢礼。'],
    objective: { type: 'talk', target: 'huolang', need: 1 },
    requires: ['hong-diao-zhi-wei'], reward: { wuzhu: 400, exp: 360, item: 'huichengfu' },
    hint: '回村找邴老四，交出残碑拓文',
  },
]

const QUEST_BY_ID = new Map<string, StoryQuestDef>(STORY_QUESTS.map((q) => [q.id, q]))
const CHAPTER_BY_ID = new Map<string, StoryChapterDef>(STORY_CHAPTERS.map((c) => [c.id, c]))

/** id 来自客户端/存档，是不受信任的输入，先收窄再查表 */
export function isStoryQuestId(v: unknown): v is StoryQuestId {
  return typeof v === 'string' && QUEST_BY_ID.has(v)
}

export function isStoryChapterId(v: unknown): v is StoryChapterId {
  return typeof v === 'string' && CHAPTER_BY_ID.has(v)
}

export function storyQuestOf(id: unknown): StoryQuestDef | null {
  if (typeof id !== 'string') return null
  return QUEST_BY_ID.get(id) ?? null
}

export function storyChapterOf(id: unknown): StoryChapterDef | null {
  if (typeof id !== 'string') return null
  return CHAPTER_BY_ID.get(id) ?? null
}
