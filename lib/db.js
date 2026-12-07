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

import fs from 'fs'
import path from 'path'

const file = path.resolve('database/db.json')
fs.mkdirSync(path.dirname(file), { recursive: true })

let data = { groups: {}, users: {}, settings: {} }
try {
  if (fs.existsSync(file)) data = { ...data, ...JSON.parse(fs.readFileSync(file, 'utf8')) }
} catch (e) {
  console.error('[DB] gagal membaca db.json, memakai data kosong')
}

let timer = null
export function save() {
  clearTimeout(timer)
  timer = setTimeout(() => {
    try {
      fs.writeFileSync(file, JSON.stringify(data, null, 2))
    } catch (e) {
      console.error('[DB] gagal menyimpan:', e.message)
    }
  }, 1500)
}

export function group(id) {
  if (!data.groups[id]) data.groups[id] = { welcome: false, goodbye: false, antilink: false }
  return data.groups[id]
}

export default { data, save, group }
