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
  cmd: ['addreseller'],
  tags: ['owner'],
  help: ['addreseller <tag/reply/nomor>'],
  owner: true,
  async run(ctx) {
    const n = ctx.target ? ctx.num(ctx.target) : ctx.args[0]?.replace(/\D/g, '')
    if (!n) return ctx.reply('Tag / reply / tulis nomornya.')
    const s = (ctx.db.data.settings.resellers ||= [])
    if (!s.includes(n)) s.push(n)
    ctx.db.save()
    return ctx.reply(`✅ Reseller ditambah: ${n}`)
  }
}
