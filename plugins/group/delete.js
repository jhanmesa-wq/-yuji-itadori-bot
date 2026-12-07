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
  cmd: ['delete', 'del'],
  tags: ['group'],
  help: ['delete (reply pesan)'],
  group: true,
  admin: true,
  botAdmin: true,
  async run(ctx) {
    const ci = ctx.contextInfo
    if (!ci?.stanzaId) return ctx.reply('Reply pesan yang ingin dihapus.')
    const mine = [ctx.sock.user.id, ctx.sock.user.lid].filter(Boolean).map(ctx.num).includes(ctx.num(ci.participant || ''))
    await ctx.sock.sendMessage(ctx.chat, { delete: { remoteJid: ctx.chat, fromMe: mine, id: ci.stanzaId, participant: ci.participant } })
  }
}
