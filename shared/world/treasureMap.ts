/**
 * 藏宝线索 —— 四处宝藏的坐标从既有地标现取，线索按种子换三种说法。
 *
 * 为什么要做：「寻宝」需要一个可指认的目标，但新增埋宝坐标会动地图数据。这里让宝藏
 * 就藏在已有的四处地标下——玩家先读到线索，再按线索回到那处地标。坐标从 LANDMARKS
 * 现算，不另开坐标表、不进协议、不进存档；种子来自 tick 或外部输入，两端同种子同线索。
 *
 * ⚠ 四处宝藏与全部线索措辞是 demo 自创（官方无寻宝系统）。
 */
import { landmarkOf, landmarkPos, type Landmark } from './landmarks'

export interface Treasure {
  id: string
  landmarkId: string
  name: string
}

export const TREASURE_IDS: readonly string[] = ['tr-bamboo', 'tr-creek', 'tr-ruins', 'tr-scree'] as const

const TREASURES: Record<string, Treasure> = {
  'tr-bamboo': { id: 'tr-bamboo', landmarkId: 'lm-wangzhu', name: '竹海遗珍' },
  'tr-creek': { id: 'tr-creek', landmarkId: 'lm-tingxi', name: '溪底沉玉' },
  'tr-ruins': { id: 'tr-ruins', landmarkId: 'lm-canbei', name: '碑下旧藏' },
  'tr-scree': { id: 'tr-scree', landmarkId: 'lm-chitie', name: '崖间矿囊' },
}

const isTreasure = (id: unknown): id is string =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(TREASURES, id)

const TEMPLATES: readonly ((name: string, place: string) => string)[] = [
  (name, place) => `「${name}」埋在${place}——站上高处，整片景致都在脚下。`,
  (name, place) => `老猎人说，${place}那处藏着「${name}」，寻常时候看不见。`,
  (name, place) => `按图索骥，先寻${place}；到了自会明白「${name}」在何方。`,
]

export function allTreasures(): Treasure[] {
  return TREASURE_IDS.map((id) => ({ ...TREASURES[id] }))
}

function landmarkFor(id: string): Landmark | null {
  return landmarkOf(TREASURES[id].landmarkId)
}

export function treasureLocation(id: unknown): { x: number; y: number } | null {
  if (!isTreasure(id)) return null
  const l = landmarkFor(id)
  return l ? landmarkPos(l) : null
}

export function treasureClue(id: unknown, seed: number): string {
  if (!isTreasure(id)) return ''
  const l = landmarkFor(id)
  if (!l) return ''
  const raw = Number.isFinite(seed) ? Math.floor(seed) : 0
  const idx = ((raw % TEMPLATES.length) + TEMPLATES.length) % TEMPLATES.length
  return TEMPLATES[idx](TREASURES[id].name, l.name)
}
