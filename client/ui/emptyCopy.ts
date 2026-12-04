/**
 * 菜单列表为空时的文案表：**纯数据**，不进协议。
 * 每条都是「一句原因 + 一句下一步」，让玩家知道该去做什么，而不是对着空白发呆。
 * 文案 demo 自创。查表一律 hasOwnProperty 守门，原型链键（toString 等）返回空串。
 */
const COPY: Readonly<Record<string, string>> = {
  sellNone: '背包里没有他要的东西。打怪、采集攒点材料，再来卖',
  partyNone: '还没组队。在下方名次表里点「邀请」就能发出邀请',
  bagNone: '背包是空的。打怪掉落、采集得来的东西都进这里，格子满了就收不进新的',
  statusNone: '身上没有状态。挨打、中毒、得了增益，都会在这里列出来',
}

export function emptyListCopy(kind: string): string {
  return Object.prototype.hasOwnProperty.call(COPY, kind) ? COPY[kind]! : ''
}
