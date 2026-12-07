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

import { api, guardPanel } from '../../lib/ptero.js'

export default {
  cmd: ['listusr'],
  tags: ['cpanel'],
  help: ['listusr'],
  async run(ctx) {
    const bad = guardPanel(ctx)
    if (bad) return ctx.reply(bad)
    try {
      const j = await api('/users?per_page=50')
      return ctx.reply(`👤 *User (${j.data.length})*\n\n` + j.data.map((u) => `• ${u.attributes.id} - ${u.attributes.username}`).join('\n'))
    } catch (e) {
      return ctx.reply(`❌ Gagal: ${e.message}`)
    }
  }
}
