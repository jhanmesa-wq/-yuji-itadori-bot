/**
 * ⟡━━━━━━━━━━━━━━━━━━⟡
 *      ᴅᴇᴠᴇʟᴏᴘᴇʀ ɪɴғᴏ
 * ⟡━━━━━━━━━━━━━━━━━━⟡
 * ✧ ᴄᴏᴅᴇᴅ ʙʏ  : ᴅʜᴀɴʏʏ
 * ✧ ᴘʀᴏᴊᴇᴄᴛ   : ᴇʟʟᴀ-ᴍᴅ
 * ✧ ᴄʀᴇᴅɪᴛ    : ᴅʜᴀɴʏʏ-ɪɴғɪɴɪᴛʏ
 * ✧ sᴀʟᴜʀᴀɴ   : https://whatsapp.com/channel/0029Vb8VtwW3wtbAWrhIo01Z
 * ⟡━━━━━━━━━━━━━━━━━━⟡
 * ⚠️ JANGAN HAPUS CREDIT INI & DILARANG DIPERJUALBELIKAN
 */

import config from '../config.js'
import db from './db.js'
import { commands, plugins } from './loader.js'
import { unwrap, getBody, num, runtime, fakeQuoted, adContext, sendButtons, sendMedia, fetchBuffer, sleep, sc, airichNodes } from './helpers.js'
import { jidNormalizedUser } from './baileys.js'
import ui from './ui.js'
const gcache = new Map()
export async function getMeta(sock, jid) {
  const c = gcache.get(jid)
  if (c && Date.now() - c.t < 60000) return c.v
  const v = await sock.groupMetadata(jid)
  gcache.set(jid, { v, t: Date.now() })
  return v
}
export const invalidateMeta = (jid) => gcache.delete(jid)

const pn = (...list) => list.filter(Boolean).find((j) => String(j).endsWith('@s.whatsapp.net'))
const partIds = (p) => [p?.id, p?.lid, p?.phoneNumber, p?.jid].filter(Boolean).map(num)

export async function handleUpsert(sock, upsert) {
  if (upsert.type !== 'notify') return
  for (const raw of upsert.messages) {
    try {
      await handleOne(sock, raw)
    } catch (e) {
      console.error('[HANDLER]', e)
    }
  }
}

async function handleOne(sock, raw) {
  if (!raw.message || raw.key.remoteJid === 'status@broadcast') return
  const message = unwrap(raw.message)
  if (!message || message.protocolMessage || message.senderKeyDistributionMessage) return

  const chat = raw.key.remoteJid
  const isGroup = chat.endsWith('@g.us')
  const fromMe = !!raw.key.fromMe

  // identitas pengirim (PN & LID)
  const rawSender = fromMe
    ? sock.user.id
    : isGroup
      ? raw.key.participant
      : chat
  const altSender = raw.key.participantAlt || raw.key.participantPn || raw.key.remoteJidAlt
  const senderJid = jidNormalizedUser(pn(rawSender, altSender) || rawSender)
  const senderIds = [rawSender, altSender, senderJid].filter(Boolean).map(num)

  const body = getBody(message).trim()
  const prefixes = config.prefix
  const prefix = prefixes.find((p) => body.startsWith(p))
  const text = body
  let command = ''
  let args = []
  let argText = ''
  if (prefix) {
    const rest = body.slice(prefix.length).trim()
    const [c, ...a] = rest.split(/\s+/)
    command = (c || '').toLowerCase()
    args = a
    argText = rest.slice((c || '').length).trim()
  }

  const isOwner = fromMe || config.owner.some((o) => senderIds.includes(o.number))
  // El proyecto no define isDeveloper(); evitar ReferenceError.
  // Los permisos de propietario siguen controlándose mediante isOwner.
  const isDev = false

  // konteks pesan yang di-reply / mention
  const type = Object.keys(message)[0]
  const ci = message[type]?.contextInfo
  const mentioned = ci?.mentionedJid || []
  const quotedParticipant = ci?.participant
  const quotedMsg = ci?.quotedMessage ? unwrap(ci.quotedMessage) : null
  const targetFromArg = args.find((a) => /^\+?\d{6,}$/.test(a.replace(/\D/g, '')) && a.replace(/\D/g, '').length >= 6)
  const target =
    mentioned[0] ||
    quotedParticipant ||
    (targetFromArg ? targetFromArg.replace(/\D/g, '') + '@s.whatsapp.net' : null)

  let meta = null
  let isAdmin = false
  let isBotAdmin = false
  const needGroup = isGroup && (command || (db.group(chat).antilink))
  if (needGroup) {
    try {
      meta = await getMeta(sock, chat)
      const botIds = [sock.user.id, sock.user.lid].filter(Boolean).map(num)
      isAdmin = meta.participants.some((p) => p.admin && partIds(p).some((i) => senderIds.includes(i)))
      isBotAdmin = meta.participants.some((p) => p.admin && partIds(p).some((i) => botIds.includes(i)))
    } catch (e) {
      console.error('[META]', e.message)
    }
  }

  const fake = fakeQuoted()
  const ctx = {
    sock, m: raw, message, chat, isGroup, fromMe,
    sender: num(senderJid), senderJid, senderIds, pushName: raw.pushName || 'User',
    text, body, prefix, prefixes, command, args, argText,
    isOwner, isDev, isAdmin, isBotAdmin, meta,
    mentioned, quotedMsg, quotedParticipant, target, contextInfo: ci,
    config, db, plugins, commands, fake,
    adContext, sendButtons, sendMedia, fetchBuffer, sleep, sc, runtime, num,
    getMeta: (j = chat) => getMeta(sock, j),
    invalidateMeta,
    reply: (t, extra = {}) =>
      sock.sendMessage(chat, { text: t, ...extra }, { quoted: raw, ...(config.airich ? { additionalNodes: airichNodes() } : {}) }),
    fakeReply: (t, extra = {}) =>
      sock.sendMessage(chat, { text: t, contextInfo: adContext({ large: false }), ...extra }, { quoted: fake || raw }),
    react: (emoji) => sock.sendMessage(chat, { react: { text: emoji, key: raw.key } }),
    stats: () => ({
      plugins: plugins.size,
      commands: commands.size,
      uptime: runtime(process.uptime())
    })
  }

  // hook "before" (mis. antilink) untuk semua pesan
  for (const p of plugins.values()) {
    if (typeof p.before === 'function') {
      try {
        if (await p.before(ctx)) return
      } catch (e) {
        console.error(`[BEFORE ${p.file}]`, e.message)
      }
    }
  }

  if (!command) return

  // mode self: hanya owner
  if (config.mode === 'self' && !isOwner) return

  // No llamar greetDeveloper() ni coreCommand(): no están definidos
  // ni importados en este proyecto. Continuar con el registro normal.

  const plugin = commands.get(command)
  if (!plugin) return

  const M = config.messages
  if (plugin.owner && !isOwner) return ctx.reply(M.owner)
  if (plugin.group && !isGroup) return ctx.reply(M.group)
  if (plugin.private && isGroup) return ctx.reply(M.private)
  if (plugin.admin && !(isAdmin || isOwner)) return ctx.reply(M.admin)
  if (plugin.botAdmin && !isBotAdmin) return ctx.reply(M.botAdmin)

  const u = (db.data.users[ctx.sender] ||= { name: ctx.pushName, first: Date.now(), count: 0 })
  const isNew = u.count === 0
  u.name = ctx.pushName
  u.last = Date.now()
  u.count++
  db.save()
  ui.cmd({
    command, name: ctx.pushName, number: ctx.sender, count: u.count, isNew,
    group: isGroup ? meta?.subject || 'grup' : null,
    role: isDev ? 'dev' : isOwner ? 'owner' : ''
  })
  try {
    await plugin.run(ctx)
  } catch (e) {
    console.error(`[ERR ${command}]`, e)
    await ctx.reply(`❌ Error al ejecutar .${command}: ${e.message}`)
  }
                      }
