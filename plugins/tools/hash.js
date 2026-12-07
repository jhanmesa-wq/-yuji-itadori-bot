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

import crypto from 'crypto'

export default {
  cmd: ['hash'],
  tags: ['tools'],
  help: ['hash <md5|sha1|sha256|sha512> <teks>'],
  async run(ctx) {
    const algo = ctx.args[0]?.toLowerCase()
    const text = ctx.argText.slice(algo?.length || 0).trim()
    if (!['md5', 'sha1', 'sha256', 'sha512'].includes(algo) || !text) return ctx.reply('Contoh: .hash sha256 halo dunia')
    return ctx.reply(`#️⃣ ${algo}\n\`${crypto.createHash(algo).update(text).digest('hex')}\``)
  }
}
