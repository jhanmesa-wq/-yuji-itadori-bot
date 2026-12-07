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

import { toggle } from '../../lib/gutil.js'
import db from '../../lib/db.js'

export default {
  cmd: ['antilink'],
  tags: ['group'],
  help: ['antilink on|off'],
  group: true,
  admin: true,
  // hapus pesan berisi link grup dari non-admin
  async before(ctx) {
    if (!ctx.isGroup || !db.group(ctx.chat).antilink) return false
    if (ctx.isAdmin || ctx.isOwner || ctx.fromMe || !ctx.isBotAdmin) return false
    if (!/chat\.whatsapp\.com\/[A-Za-z0-9]+/i.test(ctx.body)) return false
    await ctx.sock.sendMessage(ctx.chat, { delete: ctx.m.key })
    await ctx.sock.sendMessage(ctx.chat, { text: `🚫 @${ctx.sender} dilarang kirim link grup!`, mentions: [ctx.senderJid] })
    return true
  },
  run: (ctx) => toggle(ctx, 'antilink')
}
