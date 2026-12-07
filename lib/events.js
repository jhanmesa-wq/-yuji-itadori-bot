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

import db from './db.js'
import config from '../config.js'
import { makeCard } from './canvas.js'
import { num, adContext, fakeQuoted } from './helpers.js'
import { invalidateMeta } from './handler.js'
import ui from './ui.js'

const toJid = (p) => (typeof p === 'string' ? p : p?.phoneNumber || p?.id)
const toMention = (p) => (typeof p === 'string' ? p : p?.id || p?.phoneNumber)

export const DEFAULT_TEXT = {
  welcome: '✦ *ᴡᴇʟᴄᴏᴍᴇ* ✦\n\nʜᴀʟᴏ @user, sᴇʟᴀᴍᴀᴛ ᴅᴀᴛᴀɴɢ ᴅɪ *@group*\nᴍᴇᴍʙᴇʀ ᴋᴇ-@count\n\n@desc',
  goodbye: '✦ *ɢᴏᴏᴅʙʏᴇ* ✦\n\n@user ᴛᴇʟᴀʜ ᴍᴇɴɪɴɢɢᴀʟᴋᴀɴ *@group*\nsᴀᴍᴘᴀɪ ᴊᴜᴍᴘᴀ ʟᴀɢɪ.'
}

// Placeholder: @user @group @count @desc
export function fillTemplate(tpl, { user, group, count, desc }) {
  return tpl
    .replace(/@user/gi, `@${user}`)
    .replace(/@group/gi, group)
    .replace(/@count/gi, String(count))
    .replace(/@desc/gi, (desc || '').slice(0, 300))
}

// Kirim kartu welcome / goodbye untuk 1 orang. Kalau canvas gagal, tetap kirim teks.
export async function sendCard(sock, groupId, participant, isWelcome, meta) {
  meta ||= await sock.groupMetadata(groupId)
  const g = db.group(groupId)
  const jid = toJid(participant)
  const mention = toMention(participant) || jid
  if (!jid) return
  const kind = isWelcome ? 'welcome' : 'goodbye'
  const tpl = g[`${kind}Text`] || DEFAULT_TEXT[kind]
  const caption =
    fillTemplate(tpl, {
      user: num(mention),
      group: meta.subject,
      count: meta.participants.length,
      desc: meta.desc
    }) + `\n\n_${config.botName} • ᴄᴏᴅᴇᴅ ʙʏ ᴅʜᴀɴʏʏ_`

  let avatar = null
  try {
    avatar = await sock.profilePictureUrl(jid, 'image')
  } catch {}

  const opts = { quoted: fakeQuoted() }
  const contextInfo = { mentionedJid: [mention], ...adContext({ large: false }) }
  try {
    const img = await makeCard({
      type: kind,
      name: num(jid),
      groupName: meta.subject,
      count: meta.participants.length,
      avatarUrl: avatar
    })
    await sock.sendMessage(groupId, { image: img, caption, mentions: [mention], contextInfo }, opts)
  } catch (e) {
    ui.err(`kartu ${kind} gagal (${e.message}), kirim teks saja`)
    await sock.sendMessage(groupId, { text: caption, mentions: [mention] }, opts)
  }
  ui.info(`${kind} • ${meta.subject} • +${num(jid)}`)
}

export async function onParticipants(sock, ev) {
  const { id, participants, action } = ev
  if (!['add', 'remove'].includes(action)) return
  invalidateMeta(id)
  const g = db.group(id)
  const isWelcome = action === 'add'
  if (isWelcome ? !g.welcome : !g.goodbye) return

  let meta
  try {
    meta = await sock.groupMetadata(id)
  } catch (e) {
    ui.err('gagal ambil data grup:', e.message)
    return
  }
  for (const p of participants) {
    try {
      await sendCard(sock, id, p, isWelcome, meta)
    } catch (e) {
      ui.err('welcome/goodbye gagal:', e.message)
    }
  }
}
