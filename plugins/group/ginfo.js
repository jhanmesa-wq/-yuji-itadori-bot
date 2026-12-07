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

import db from '../../lib/db.js'

export default {
  cmd: ['ginfo', 'infogrup'],
  tags: ['group'],
  help: ['ginfo'],
  group: true,
  async run(ctx) {
    const m = ctx.meta
    const g = db.group(ctx.chat)
    const admins = m.participants.filter((p) => p.admin).length
    return ctx.reply(
      `👥 *${m.subject}*\n\n• Member  : ${m.participants.length}\n• Admin   : ${admins}\n• Welcome : ${g.welcome ? 'on' : 'off'}\n• Goodbye : ${g.goodbye ? 'on' : 'off'}\n• Antilink: ${g.antilink ? 'on' : 'off'}\n\n${m.desc || ''}`
    )
  }
}
