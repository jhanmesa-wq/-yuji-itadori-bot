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
  cmd: ['add'],
  tags: ['group'],
  help: ['add <nomor>'],
  group: true,
  admin: true,
  botAdmin: true,
  async run(ctx) {
    const n = ctx.args[0]?.replace(/\D/g, '')
    if (!n) return ctx.reply(`Contoh: ${ctx.prefixes[0]}add 628xxxx`)
    await ctx.sock.groupParticipantsUpdate(ctx.chat, [n + '@s.whatsapp.net'], 'add')
    ctx.invalidateMeta(ctx.chat)
    return ctx.reply('✅ Permintaan add dikirim.')
  }
}
