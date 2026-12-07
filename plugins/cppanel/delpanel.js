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
  cmd: ['delpanel'],
  tags: ['cpanel'],
  help: ['delpanel <id>'],
  owner: true,
  async run(ctx) {
    const bad = guardPanel(ctx)
    if (bad) return ctx.reply(bad)
    const id = parseInt(ctx.args[0])
    if (!id) return ctx.reply(`Contoh: ${ctx.prefixes[0]}delpanel 12`)
    try {
      await api(`/servers/${id}`, 'DELETE')
      return ctx.reply('✅ server dihapus.')
    } catch (e) {
      return ctx.reply(`❌ Gagal: ${e.message}`)
    }
  }
}
