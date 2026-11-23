/**
 * 地标传说 —— 八处有名地标各配一段「为什么这里有这个名字」的传说，走到过才读得到。
 *
 * 为什么要做：`shared/world/landmarks.ts` 给了坐标与一句 note，但玩家看见「望竹台」
 * 只会当作一个地名。传说层让每个地名背后有一句可讲的故事，把「路过一处坐标」变成
 * 「认得一个地方」。解锁判据只依赖外部传入的踏勘 id 列表（与探索进度同一口径），
 * 不进协议、不进存档：换机重登按同一列表复算，服务端无需知道你何时到过。
 *
 * ⚠ 全部传说标题、正文、提示是 demo 自创（官方无地标名录）。
 */
import { LANDMARKS } from './landmarks'

export interface LandmarkLegend {
  id: string
  title: string
  text: string
  /** 未解锁时给的风闻提示 */
  rumor: string
}

const LEGENDS: readonly LandmarkLegend[] = [
  { id: 'lm-wangzhu', title: '望竹台的来历', rumor: '村东那处高台，据说站上去能看见竹海的尽头。', text: '早年山民伐竹，堆土成台以望远。后来竹子越伐越少，台子反倒成了看竹的地方——站上去，整片幽篁里都在脚下起伏。' },
  { id: 'lm-sundong', title: '笋王洞', rumor: '竹根下有个幽洞，老人们不让小孩靠近。', text: '洞里常年渗出凉气，竹根粗得能当桥。樵夫说百年才出一株笋王，谁挖到谁家吃一整年——只是没人真的见过。' },
  { id: 'lm-tingxi', title: '听溪亭', rumor: '溪湾上有座木亭，水声终年不断。', text: '亭子无匾，只有一根木柱刻着「听」字。夜里水声盖住脚步，赶路人常在此歇到天亮，说水声比人声让人安心。' },
  { id: 'lm-qiantan', title: '浅滩渡', rumor: '溪水最浅处，涉水可过。', text: '滩底铺着卵石，水只没过脚踝。石缝里偶尔冲出残玉，溪谷的人说那是上游古迹带埋的东西，被水送了下来。' },
  { id: 'lm-duanque', title: '断阙门', rumor: '仅剩半边的汉阙，是古迹带的门面。', text: '双阙本该成对，左边那座不知何年塌了。剩下的半边仍立着，阙楼外挑的檐角指向谷外——像是在等人从那条路回来。' },
  { id: 'lm-canbei', title: '残碑林', rumor: '碑石成林，字已漫漶不可读。', text: '碑上多是记功的文字，如今苔痕盖住大半。唯独几块碑底刻着同一个「守」字，字迹最深——守什么，没人说得清。' },
  { id: 'lm-chitie', title: '赤铁崖', rumor: '崖面泛赤，赤铁矿由此得名。', text: '崖壁的红不是晚霞，是矿脉里的铁锈。铁匠认得这种矿：炼出来的器物件件顺手，只是得走到乱石岗才能挖到。' },
  { id: 'lm-luanshi', title: '乱石阵', rumor: '巨石堆成迷阵，精英在此巡守。', text: '巨石叠得没有章法，进去容易转向。六只守关精英贴着谷壁立着，像是给这条旧道站岗——它们守的到底是什么，得自己去看。' },
] as const

const BY_ID = new Map<string, LandmarkLegend>(LEGENDS.map((l) => [l.id, l]))
const REAL = new Set<string>(LANDMARKS.map((l) => l.id))

export function legendOf(id: unknown): LandmarkLegend | null {
  if (typeof id !== 'string') return null
  return BY_ID.get(id) ?? null
}

function seenSet(seen: unknown): Set<string> {
  const out = new Set<string>()
  if (!Array.isArray(seen)) return out
  for (const id of seen) if (typeof id === 'string' && REAL.has(id)) out.add(id)
  return out
}

export function legendUnlocked(seen: unknown, id: unknown): boolean {
  if (typeof id !== 'string' || !REAL.has(id)) return false
  return seenSet(seen).has(id)
}

export function legendAlbum(seen: unknown): LandmarkLegend[] {
  const set = seenSet(seen)
  return LEGENDS.filter((l) => set.has(l.id)).map((l) => ({ ...l }))
}

export function nextLegendHint(seen: unknown): string {
  const set = seenSet(seen)
  const next = LEGENDS.find((l) => !set.has(l.id))
  return next ? next.rumor : ''
}
