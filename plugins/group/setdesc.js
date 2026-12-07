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

export default {
  cmd: ['setdesc'],
  tags: ['group'],
  help: ['setdesc <deskripsi>'],
  group: true,
  admin: true,
  botAdmin: true,
  async run(ctx) {
    if (!ctx.argText) return ctx.reply('Tulis deskripsi barunya.')
    await ctx.sock.groupUpdateDescription(ctx.chat, ctx.argText)
    return ctx.reply('✅ Deskripsi grup diubah.')
  }
}
