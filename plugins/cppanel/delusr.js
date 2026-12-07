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

import config from '../../config.js'
import { api, guardPanel } from '../../lib/ptero.js'

export default {
  cmd: ['delusr'],
  tags: ['cpanel'],
  help: ['delusr <id>'],
  owner: true,
  async run(ctx) {
    const bad = guardPanel(ctx)
    if (bad) return ctx.reply(bad)
    const id = parseInt(ctx.args[0])
    if (!id) return ctx.reply(`Contoh: ${ctx.prefixes[0]}delusr 12`)
    try {
      await api(`/users/${id}`, 'DELETE')
      return ctx.reply('✅ user dihapus.')
    } catch (e) {
      return ctx.reply(`❌ Gagal: ${e.message}`)
    }
  }
}
