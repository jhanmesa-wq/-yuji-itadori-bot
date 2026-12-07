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

export const PLANS = Object.fromEntries(
  Array.from({ length: 10 }, (_, i) => {
    const gb = i + 1
    return [`${gb}gb`, { ram: gb * 1024, disk: gb * 1024, cpu: 40 + gb * 20 }]
  })
)
PLANS.unli = { ram: 0, disk: 0, cpu: 0 }

export const cp = () => config.cpanel
const base = () => cp().domain.replace(/\/+$/, '')

export async function api(path, method = 'GET', body) {
  const res = await fetch(`${base()}/api/application${path}`, {
    method,
    headers: { Authorization: `Bearer ${cp().apikey}`, Accept: 'application/json', 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  })
  if (res.status === 204) return {}
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json?.errors?.[0]?.detail || `HTTP ${res.status}`)
  return json
}

export const canUse = (ctx) =>
  ctx.isOwner || (cp().resellers || []).includes(ctx.sender) || (db.data.settings.resellers || []).includes(ctx.sender)

// Pemeriksaan umum sebelum perintah cpanel; mengembalikan teks error atau null.
export const guardPanel = (ctx) => {
  if (!canUse(ctx)) return '❌ Khusus *Owner / Reseller*.'
  if (!cp().domain || !cp().apikey) return '⚠️ Isi `cpanel.domain` dan `cpanel.apikey` di config.js dulu.'
  return null
}
