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
  cmd: ['unblock'],
  tags: ['owner'],
  help: ['unblock <tag/reply/nomor>'],
  owner: true,
  async run(ctx) {
    const jid = ctx.target || (ctx.isGroup ? null : ctx.chat)
    if (!jid) return ctx.reply('Tag / reply / tulis nomor yang dimaksud.')
    await ctx.sock.updateBlockStatus(jid, 'unblock')
    return ctx.reply('✅ unblock berhasil.')
  }
}
