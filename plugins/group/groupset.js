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
  cmd: ['group', 'gc', 'opengc', 'closegc'],
  tags: ['group'],
  help: ['group open|close (opengc / closegc)'],
  group: true,
  admin: true,
  botAdmin: true,
  async run(ctx) {
    const v = ctx.command === 'opengc' ? 'open' : ctx.command === 'closegc' ? 'close' : ctx.args[0]?.toLowerCase()
    if (!['open', 'close'].includes(v)) return ctx.reply(`Pakai: ${ctx.prefixes[0]}group open | close`)
    await ctx.sock.groupSettingUpdate(ctx.chat, v === 'open' ? 'not_announcement' : 'announcement')
    return ctx.reply(`✅ Grup ${v === 'open' ? 'dibuka' : 'ditutup'}.`)
  }
}
