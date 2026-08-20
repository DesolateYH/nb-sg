import { randomUUID } from 'node:crypto'
import type { WebSocket } from 'ws'
import {
  CHAT_COOLDOWN_S, JINCHUANGYAO_HEAL, LEVELUP_ATK_GAIN, LEVELUP_HP_GAIN,
  MAX_CMDS_PER_SEC, MAX_INPUTS_PER_SEC, PICKUP_RANGE, TICK_RATE,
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

  if (Math.hypot(d.x - p.x, d.y - p.y) > PICKUP_RANGE) return

  // 本职业秘籍：直接习得并消耗，不占背包
  if (ITEMS[d.itemId].kind === 'manual' && classOfManual(d.itemId) === p.cls && !p.hasSkill) {
    p.hasSkill = true
    room.drops.delete(dropId)
    room.events.push({ type: 'learn', playerId: p.id, skillName: CLASSES[p.cls].skillName })
    room.markDirty(p.id)
    return
  }

  if (!addItem(p, d.itemId, d.count)) {
    room.events.push({ type: 'notice', playerId: p.id, text: '背包已满' })
    return
  }
  room.drops.delete(dropId)
  room.markDirty(p.id)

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
  room.markDirty(p.id)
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
      const token = msg.token ?? randomUUID()
      const saved = msg.token && room.store ? room.store.load(msg.token) : null

      // 快照里的 id 每次连接重新生成；token 是凭据，绝不进快照
      const id = randomUUID()
      const p = newPlayer(id, msg.nickname, saved?.cls ?? msg.cls, room.map)
      if (saved) {
        p.level = saved.level
        p.exp = saved.exp
        p.maxHp = CLASSES[p.cls].maxHp + (saved.level - 1) * LEVELUP_HP_GAIN
        p.atk = CLASSES[p.cls].atk + (saved.level - 1) * LEVELUP_ATK_GAIN
        p.hp = Math.min(saved.hp, p.maxHp)
        p.hasSkill = saved.hasSkill
        p.wuzhu = saved.wuzhu
        p.inventory = saved.inventory
        if (p.hp <= 0) p.hp = p.maxHp
      }

      room.addPlayer(p, {
        id, token, send,
        inputQueue: [],
        lastSeqAccepted: -1,
        lastAckSeq: -1,
        // 初值给满：每 tick 只回充 4.5 条，从 0 起步会把客户端的首个输入包整批饿死
        inputBudget: MAX_INPUTS_PER_SEC,
        cmdBudget: MAX_CMDS_PER_SEC,
        chatCooldown: 0,
      })
      playerId = id
      send({ t: 'welcome', playerId: id, token, mapId: room.map.id, tickRate: TICK_RATE })

      if (saved && saved.cls !== msg.cls) {
        room.events.push({
          type: 'notice', playerId: id,
          text: `已恢复原有角色：${CLASSES[saved.cls].name}`,
        })
      }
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

        // 同一批里只留最后一条 moveTo：连点鼠标时前面几条必然被后面覆盖，
        // 提前丢掉能省掉同样多次 A*（spec 12.3 的缓解手段 2）
        let lastMoveIdx = -1
        for (let i = 0; i < ordered.length; i++) {
          if (ordered[i].cmd?.type === 'moveTo') lastMoveIdx = i
        }

        for (let i = 0; i < ordered.length; i++) {
          const inp = ordered[i]
          if (inp.seq <= c.lastSeqAccepted) continue // 去重
          c.lastSeqAccepted = inp.seq

          let cmd = inp.cmd
          if (cmd?.type === 'moveTo' && i !== lastMoveIdx) cmd = null
          if (cmd !== null) {
            // 命令配额不够就只抹 cmd，保留子步 —— 丢子步会破坏 seq 与子步的 1:1
            if (c.cmdBudget >= 1) c.cmdBudget -= 1
            else cmd = null
          }
          c.inputQueue.push({ seq: inp.seq, cmd })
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
