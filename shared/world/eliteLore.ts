/**
 * 守关精英小传 —— 六只精英各有名字与来历，首次击杀后写进小传册。
 *
 * 为什么要做：README 说六只精英「贴着谷壁站，是往边上走理由」，但它们现在只有血 ×4、
 * 伤 ×1.8 这些数字。小传层给每只一个可讲的故事——它们守的是矿下的旧道，而不是
 * 站着挨打的血包。解锁判据只用外部传入的击杀 id 列表，与探索进度同一口径，
 * 不进协议、不进存档（换机按同一列表复算）。
 *
 * ⚠ 六只精英的名字、来历、提示是 demo 自创（官方无精英名录）。
 */
import { MOB_SPAWNS } from '../mobs'

export const ELITE_IDS: readonly string[] = MOB_SPAWNS.filter((s) => s.elite).map((s) => s.id)

export interface EliteLore {
  id: string
  name: string
  title: string
  text: string
  hint: string
}

const LORE: Record<string, Omit<EliteLore, 'id'>> = {
  e1: { name: '赤影', title: '西壁守者', text: '最西边谷壁下那只，毛色被矿脉染成暗红。它守的是壁缝里一条几乎被碎石埋死的旧道。', hint: '西壁脚下的暗红影子，据说守着一条旧道。' },
  e2: { name: '断风', title: '北壁守者', text: '谷壁北面的风口，风常年贴着壁走。它站在风口不动，像是在听旧道深处有没有脚步声。', hint: '北壁风口有只不动的影子，风都绕着它走。' },
  e3: { name: '领主', title: '南壁守者', text: '南壁那片乱石最密，它卧在石堆高处。山民说它比其余五只都老，记得旧道通行的年月。', hint: '南壁石堆高处卧着一只，眼神最像见过世面。' },
  e4: { name: '玄爪', title: '西北壁守者', text: '西北角的崖面最陡，它爪下的石头被磨出深痕。矿脉从这里露出头，它便一直守在这里。', hint: '西北陡崖下有磨痕，是它常年站岗留下的。' },
  e5: { name: '寒瞳', title: '西南壁守者', text: '西南壁背阴，终年不见日光。它的眼睛在暗处发亮，山民说那是旧道的灯映进去的。', hint: '西南背阴处有两点亮光，近看才知道是它的眼睛。' },
  e6: { name: '镇关', title: '东壁守者', text: '东壁正对谷口，是旧道的尽头。它站在那里，像是给整条路收尾——过了它，就到谷外了。', hint: '东壁那只守在旧道尽头，过了它就是谷外。' },
}

const isElite = (id: unknown): id is string =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(LORE, id) && ELITE_IDS.includes(id)

export function eliteLore(id: unknown): EliteLore | null {
  if (!isElite(id)) return null
  return { id, ...LORE[id] }
}

function killedSet(killed: unknown): Set<string> {
  const out = new Set<string>()
  if (!Array.isArray(killed)) return out
  const real = new Set<string>(ELITE_IDS)
  for (const id of killed) if (typeof id === 'string' && real.has(id)) out.add(id)
  return out
}

export function eliteAlbum(killed: unknown): EliteLore[] {
  const set = killedSet(killed)
  return ELITE_IDS.filter((id) => set.has(id)).map((id) => eliteLore(id)!)
}

export function eliteLoreHint(killed: unknown): string {
  const set = killedSet(killed)
  const next = ELITE_IDS.find((id) => !set.has(id))
  return next ? LORE[next].hint : ''
}
