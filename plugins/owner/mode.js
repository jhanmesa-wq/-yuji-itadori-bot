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

export default {
  cmd: ['mode'],
  tags: ['owner'],
  help: ['mode <public|self>'],
  owner: true,
  async run(ctx) {
    const v = ctx.args[0]?.toLowerCase()
    if (!['public', 'self'].includes(v)) return ctx.reply(`Mode sekarang: *${config.mode}*\nPakai: ${ctx.prefixes[0]}mode public | self`)
    config.mode = v
    return ctx.reply(`✅ Mode diubah ke *${v}* (sampai bot restart; ubah di config.js agar permanen).`)
  }
}
