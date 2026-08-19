import { randomUUID } from 'node:crypto'
import type { WebSocket } from 'ws'
import {
  CHAT_COOLDOWN_S, JINCHUANGYAO_HEAL, MAX_INPUTS_PER_SEC,
  PICKUP_RANGE, PLAYER_H, PLAYER_W, TICK_RATE,
} from '../shared/constants'
import { CLASSES, classOfManual } from '../shared/classes'
import { ITEMS, itemName } from '../shared/items'
import { parseClientMsg } from '../shared/protocol'
import type { ServerMsg } from '../shared/protocol'
import { addItem, consumeSlot } from './inventory'
import { newPlayer, type Room } from './room'

const INPUT_QUEUE_MAX = 180

export function handlePickup(room: Room, playerId: string, dropId: string): void {
  const p = room.players.get(playerId)
  const d = room.drops.get(dropId)
  if (!p || !d || p.dead) return

  const cx = p.x + PLAYER_W / 2
  const cy = p.y + PLAYER_H / 2
  if (Math.hypot(d.x - cx, d.y - cy) > PICKUP_RANGE) return

  // 本职业秘籍：直接习得并消耗，不占背包
  if (ITEMS[d.itemId].kind === 'manual' && classOfManual(d.itemId) === p.cls && !p.hasSkill) {
    p.hasSkill = true
    room.drops.delete(dropId)
    room.events.push({ type: 'learn', playerId: p.id, skillName: CLASSES[p.cls].skillName })
    return
  }

  if (!addItem(p, d.itemId, d.count)) {
    room.events.push({ type: 'notice', playerId: p.id, text: '背包已满' })
    return
  }
  room.drops.delete(dropId)

  if (ITEMS[d.itemId].kind === 'manual' && classOfManual(d.itemId) !== p.cls) {
    room.events.push({
      type: 'notice', playerId: p.id,
      text: `${itemName(d.itemId)}非本职业可用`,
    })
  }
}

export function handleUseItem(room: Room, playerId: string, slot: number): void {
  const p = room.players.get(playerId)
  if (!p || p.dead) return
  const s = p.inventory[slot]
  if (!s) return

  if (ITEMS[s.itemId].kind !== 'consumable') {
    room.events.push({
      type: 'notice', playerId: p.id,
      text: `${itemName(s.itemId)}不能使用`,
    })
    return
  }

  if (!consumeSlot(p, slot, 1)) return

  const before = p.hp
  p.hp = Math.min(p.maxHp, p.hp + JINCHUANGYAO_HEAL)
  room.events.push({
    type: 'heal', targetId: p.id,
    amount: p.hp - before, x: p.x, y: p.y,
  })
}

export function attachConnection(room: Room, ws: WebSocket): void {
  let playerId: string | null = null

  const send = (msg: ServerMsg): void => {
    if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(msg))
  }

  const reject = (code: string, message: string): void => {
    send({ t: 'error', code, message })
    ws.close()
  }

  ws.on('message', (data) => {
    const msg = parseClientMsg(data.toString())
    if (!msg) {
      reject('BAD_MESSAGE', '消息格式非法')
      return
    }

    if (msg.t === 'join') {
      if (playerId) return
      if (room.isFull()) {
        reject('ROOM_FULL', '房间已满，最多 20 人')
        return
      }
      const id = randomUUID()
      const token = msg.token ?? randomUUID()
      const p = newPlayer(id, msg.nickname, msg.cls, room.map)
      room.addPlayer(p, {
        id, token, send,
        inputQueue: [],
        lastSeqAccepted: -1,
        lastAckSeq: -1,
        lastInputApplied: null,
        missedSubsteps: 0,
        // 初值给满：每 tick 只回充 4.5 条，从 0 起步会把客户端的首个输入包整批饿死
        inputBudget: MAX_INPUTS_PER_SEC,
        chatCooldown: 0,
      })
      playerId = id
      send({ t: 'welcome', playerId: id, token, mapId: room.map.id, tickRate: TICK_RATE })
      return
    }

    if (!playerId) {
      reject('NOT_JOINED', '尚未加入房间')
      return
    }
    const c = room.clients.get(playerId)
    if (!c) return

    switch (msg.t) {
      case 'input': {
        // 超配额只丢超出的部分，不整批丢——整批丢会让轻微超速的客户端完全卡住
        const allowed = Math.floor(c.inputBudget)
        if (allowed <= 0) return
        const ordered = [...msg.inputs].sort((a, b) => a.seq - b.seq).slice(0, allowed)
        c.inputBudget -= ordered.length
        for (const inp of ordered) {
          if (inp.seq <= c.lastSeqAccepted) continue // 去重
          c.lastSeqAccepted = inp.seq
          c.inputQueue.push(inp)
        }
        if (c.inputQueue.length > INPUT_QUEUE_MAX) {
          c.inputQueue.splice(0, c.inputQueue.length - INPUT_QUEUE_MAX)
        }
        break
      }
      case 'chat': {
        if (c.chatCooldown > 0) return
        c.chatCooldown = CHAT_COOLDOWN_S
        const p = room.players.get(playerId)
        if (!p) return
        // text 已在 parseClientMsg 里做过截断与控制字符清洗
        room.broadcast({ t: 'chat', playerId, nickname: p.nickname, text: msg.text })
        break
      }
      case 'pickup':
        handlePickup(room, playerId, msg.dropId)
        break
      case 'useItem':
        handleUseItem(room, playerId, msg.slot)
        break
    }
  })

  ws.on('close', () => {
    if (playerId) room.removePlayer(playerId)
  })

  ws.on('error', () => {
    if (playerId) room.removePlayer(playerId)
  })
}
