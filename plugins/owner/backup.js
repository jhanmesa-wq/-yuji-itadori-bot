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
import { zipFolder } from '../../lib/zip.js'

export default {
  cmd: ['backup', 'backupsc'],
  tags: ['owner'],
  help: ['backup', 'backup full (+session)'],
  owner: true,
  async run(ctx) {
    const full = ctx.args[0]?.toLowerCase() === 'full'
    await ctx.reply(config.messages.wait)
    const skip = ['node_modules', '.git', ...(full ? [] : [config.sessionName])]
    const { buffer, count } = zipFolder(process.cwd(), skip)
    const mb = buffer.length / 1048576
    if (mb > 95) return ctx.reply(`❌ Ukuran backup ${mb.toFixed(1)} MB melebihi batas kirim WhatsApp.`)
    const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')
    // dikirim ke chat pribadi pengirim, tidak pernah ke grup
    await ctx.sock.sendMessage(ctx.senderJid, {
      document: buffer,
      mimetype: 'application/zip',
      fileName: `yuji-backup-${stamp}.zip`,
      caption: `💾 Backup ${count} file (${mb.toFixed(2)} MB)\n` + (full ? '⚠️ Berisi SESSION login, jangan dibagikan!' : 'Tanpa node_modules & session.')
    })
    if (ctx.isGroup) await ctx.reply('✅ Backup dikirim ke chat pribadi.')
  }
}
