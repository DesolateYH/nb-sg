import { KEY } from '../input/Keys'
import { keyLabel } from './keyHints'
import type { Tip } from './tipRotate'

/**
 * 小贴士的文案。键位写法从 KEY 现取（经 keyLabel），改了键位文案自动跟着变，
 * 不手抄第二份键位表。功能描述都与 keyHints 里的说明一致，句子短，
 * 免得撑宽左上那一行。
 *
 * 只写键盘操作：触屏端不显示小贴士（见 Hud），那边没有这些键。
 */
export const TIPS: Tip[] = [
  { id: 'map', text: `按 ${keyLabel(KEY.map)} 开全屏地图，驿站都标在上面` },
  { id: 'menu', text: `按 ${keyLabel(KEY.menu)} 开菜单` },
  { id: 'bag', text: `按 ${keyLabel(KEY.bag)} 开背包` },
  { id: 'pickup', text: `按 ${keyLabel(KEY.pickup)} 拾取，自己打的掉落会自动进包` },
  { id: 'medicine', text: `按 ${keyLabel(KEY.useMedicine)} 用金创药` },
  { id: 'shop', text: `靠近货郎、铁匠、驿站时按 ${keyLabel(KEY.shop)} 打交道` },
  { id: 'stop', text: `按 ${keyLabel(KEY.stop)} 停手` },
]
