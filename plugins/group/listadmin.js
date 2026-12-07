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
  cmd: ['listadmin', 'admins'],
  tags: ['group'],
  help: ['listadmin'],
  group: true,
  async run(ctx) {
    const adm = ctx.meta.participants.filter((p) => p.admin)
    const ids = adm.map((p) => p.id)
    return ctx.sock.sendMessage(
      ctx.chat,
      { text: `👮 *Admin grup* (${adm.length})\n\n` + ids.map((i, n) => `${n + 1}. @${ctx.num(i)}`).join('\n'), mentions: ids },
      { quoted: ctx.m }
    )
  }
}
