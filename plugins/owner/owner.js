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

export default {
  cmd: ['owner', 'contact'],
  tags: ['owner'],
  help: ['owner'],
  async run(ctx) {
    const contacts = config.owner.map((o) => ({
      displayName: o.name,
      vcard: `BEGIN:VCARD\nVERSION:3.0\nN:;${o.name};;;\nFN:${o.name}\nitem1.TEL;waid=${o.number}:+${o.number}\nitem1.X-ABLabel:Owner\nEND:VCARD`
    }))
    await ctx.sock.sendMessage(ctx.chat, { contacts: { displayName: `${config.botName} Owner`, contacts } }, { quoted: ctx.fake || ctx.m })
  }
}
