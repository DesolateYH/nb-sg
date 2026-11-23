/**
 * 驿站碑文 —— 九座驿站各立一块碑，写明「这座驿站为什么会在这里」。
 *
 * 为什么要做：`shared/waystation.ts` 只给了名字、坐标与车费，驿站是纯功能节点。碑文层
 * 把每座驿站放进世界史——中心村是谷口旧驿，溪谷四驿是水道边的歇脚处，古迹四驿是
 * 守望旧道的哨点。玩家踏勘时读到的是一段来历，而不只是一个可传送的坐标。
 * 名字从 WAYSTATIONS 现取，不另抄一份；不进协议、不进存档。
 *
 * ⚠ 全部碑文是 demo 自创（官方只给了驿站机制，没有驿站名录与来历）。
 */
import { WAYSTATIONS } from '../waystation'

export interface WaystationLore {
  id: string
  name: string
  title: string
  text: string
}

const LORE: Record<string, { title: string; text: string; epitaph: string }> = {
  cun: { title: '谷口旧驿', text: '巴郡东郊的谷口，两间茅屋一间铺子。最早是山民歇脚的棚子，后来商队多了，才立起这块碑。', epitaph: '谷口首驿 · 往来皆歇脚' },
  xigu1: { title: '西北水驿', text: '溪谷西北，水道拐弯处。早年竹筏顺流而下在此靠岸，筏工凿石为碑，记水深浅。', epitaph: '水浅可涉 · 筏至此卸货' },
  xigu2: { title: '东北芦驿', text: '溪谷东北，芦苇没膝。驿卒以芦根为柴，冬日在此烤火，碑上还留着熏痕。', epitaph: '芦深掩路 · 火暖过客' },
  xigu3: { title: '东南渡驿', text: '溪谷东南，浅滩渡口。涉水过溪的人在此换鞋，碑面被水磨得光滑。', epitaph: '滩平水缓 · 涉者易行' },
  xigu4: { title: '西岸驿', text: '溪谷西岸，水声终年不断。听溪亭的老人说，这碑立起来那年，溪水忽然改了道。', epitaph: '水声掩步 · 碑记改道' },
  guji1: { title: '北哨', text: '古迹西北，断墙之外。哨兵在此望谷口，墙塌了之后碑还立着。', epitaph: '断墙为界 · 望谷口' },
  guji2: { title: '东哨', text: '古迹东北，汉阙之侧。阙楼塌了半边，剩下的半边正好指着这条通往谷外的旧道。', epitaph: '半阙指路 · 旧道通谷外' },
  guji3: { title: '南哨', text: '古迹南面，残碑成林。哨兵在碑林里迷过路，于是立了这块最高的碑当路标。', epitaph: '碑林为标 · 迷者可循' },
  guji4: { title: '西哨', text: '古迹西缘，最靠外的一座。再往外就是乱石岗，守关精英的影子在碑上投下暗色。', epitaph: '西出即石原 · 行者慎之' },
}

const isReal = (id: unknown): id is string =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(LORE, id)

export function waystationLore(id: unknown): WaystationLore | null {
  if (!isReal(id)) return null
  const w = WAYSTATIONS.find((x) => x.id === id)
  if (!w) return null
  return { id, name: w.name, title: LORE[id].title, text: LORE[id].text }
}

export function allWaystationLore(): WaystationLore[] {
  return WAYSTATIONS.map((w) => ({
    id: w.id, name: w.name, title: LORE[w.id]?.title ?? '', text: LORE[w.id]?.text ?? '',
  }))
}

export function waystationEpitaph(id: unknown): string {
  if (!isReal(id)) return ''
  return LORE[id].epitaph
}
