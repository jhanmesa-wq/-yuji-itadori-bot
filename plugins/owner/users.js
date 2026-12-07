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
  cmd: ['users', 'listuser'],
  tags: ['owner'],
  help: ['users'],
  owner: true,
  async run(ctx) {
    const all = Object.entries(ctx.db.data.users)
    if (!all.length) return ctx.reply('Belum ada pengguna.')
    const top = all.sort((a, b) => b[1].count - a[1].count).slice(0, 20)
    return ctx.reply(`👤 *Pengguna bot* (${all.length})\n\n` + top.map(([n, u], i) => `${i + 1}. ${u.name} (${n}) - ${u.count}x`).join('\n'))
  }
}
