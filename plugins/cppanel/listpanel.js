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
  cmd: ['listpanel'],
  tags: ['cpanel'],
  help: ['listpanel'],
  async run(ctx) {
    const bad = guardPanel(ctx)
    if (bad) return ctx.reply(bad)
    try {
      const j = await api('/servers?per_page=50')
      if (!j.data.length) return ctx.reply('Belum ada server.')
      return ctx.reply(`🖥 *Server (${j.data.length})*\n\n` + j.data.map((s) => `• ${s.attributes.id} - ${s.attributes.name} (user ${s.attributes.user})`).join('\n'))
    } catch (e) {
      return ctx.reply(`❌ Gagal: ${e.message}`)
    }
  }
}
