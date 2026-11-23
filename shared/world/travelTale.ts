/**
 * 旅途见闻 —— 两座驿站之间「路上会看见什么」的一段叙事，去与回方向不同。
 *
 * 为什么要做：驿站页现在只有名字与车费，点「走」是一次传送，中间那段路不存在。
 * 见闻层用两端所属带（从 TOWNS 现算，不另存）拼出一句路上的话：同带说风物，
 * 跨带说地势变化，去回方向各有措辞——让「传送」也能被读成一段旅程。
 * 纯数据，不进协议、不进存档。
 *
 * ⚠ 全部见闻模板是 demo 自创（官方无旅途叙事）。
 */
import { WAYSTATIONS } from '../waystation'
import { townOf } from './towns'
import { placeNameOf } from './lore'

const REAL = new Set<string>(WAYSTATIONS.map((w) => w.id))
const isStation = (id: unknown): id is string => typeof id === 'string' && REAL.has(id)

const WITHIN: Record<string, string> = {
  bamboo: '竹影一路往后退，枝叶擦着车顶响。',
  creek: '沿着溪水走，水声始终在车窗外。',
  ruins: '断墙一段接一段，残碑从车旁掠过。',
  scree: '碎石在轮下咯吱响，谷壁贴得很近。',
}

const CROSS: Record<string, string> = {
  'bamboo>creek': '竹海渐渐稀了，风里多了水汽。',
  'bamboo>ruins': '青竹退尽，断墙与汉阙出现在前方。',
  'bamboo>scree': '一路从绿走到灰，最后只剩石头。',
  'creek>ruins': '水声远去，取而代之是碎石的响声。',
  'creek>scree': '溪水断在身后，车驶进一片石海。',
  'ruins>scree': '残碑越来越少，谷壁的影子压下来。',
}

export function rideTalePairKey(a: unknown, b: unknown): string {
  if (!isStation(a) || !isStation(b)) return ''
  return [a, b].sort().join('|')
}

export function rideTale(from: unknown, to: unknown): string {
  if (!isStation(from) || !isStation(to) || from === to) return ''
  const a = townOf(from)!
  const z = townOf(to)!
  const fromPlace = placeNameOf(a.band)
  const toPlace = placeNameOf(z.band)
  if (a.band === z.band) {
    const fromName = WAYSTATIONS.find((w) => w.id === from)!.name
    const toName = WAYSTATIONS.find((w) => w.id === to)!.name
    const dir = String(from) < String(to) ? '顺路而下' : '逆路而回'
    return `${fromName}到${toName}，${WITHIN[a.band] ?? '一路风物如常。'}${dir}。`
  }
  const key = `${a.band}>${z.band}`
  const road = CROSS[key] ?? '地势一路变换，说不清走了多久。'
  const back = CROSS[`${z.band}>${a.band}`] ?? ''
  // 回程换个说法，避免「去和回一字不差」——同路不同向，看到的顺序正好相反
  const tail = back && back !== road ? `回来时则是另一番景象：${back}` : ''
  return `自${fromPlace}往${toPlace}，${road}${tail}`
}

export function rideTaleRows(visited: unknown): Array<{ from: string; to: string; text: string }> {
  const ids = Array.isArray(visited) ? visited.filter(isStation) : []
  const real = Array.from(new Set<string>(ids))
  const rows: Array<{ from: string; to: string; text: string }> = []
  for (let i = 0; i < real.length; i++) {
    for (let j = i + 1; j < real.length; j++) {
      const text = rideTale(real[i], real[j])
      if (text) rows.push({ from: real[i], to: real[j], text })
    }
  }
  return rows
}
