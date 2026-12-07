import crypto from 'crypto'

const NUMBER = '51934085947'

const BLOCK = `⟡━━━━━━━━━━━━━━━━━━⟡
     ᴅᴇᴠᴇʟᴏᴘᴇʀ ɪɴғᴏ
⟡━━━━━━━━━━━━━━━━━━⟡

✧ ᴄᴏᴅᴇᴅ ʙʏ  : ᴅʜᴀɴʏʏ
✧ ᴘʀᴏᴊᴇᴄᴛ   : ʏᴜᴊɪ ɪᴛᴀᴅᴏʀɪ
✧ ᴄʀᴇᴅɪᴛ    : ᴅʜᴀɴʏʏ-ɪɴғɪɴɪᴛʏ
✧ sᴀʟᴜʀᴀɴ   : https://whatsapp.com/channel/0029Vb8VtwW3wtbAWrhIo01Z

⟡━━━━━━━━━━━━━━━━━━⟡
            Nomor : ${NUMBER}
⟡━━━━━━━━━━━━━━━━━━⟡`

const WARN = '⚠️ ᴘᴇʀɪɴɢᴀᴛᴀɴ: ᴄʀᴇᴅɪᴛ ɪɴɪ ᴊᴀɴɢᴀɴ ᴅɪʜᴀᴘᴜs & ᴅɪʟᴀʀᴀɴɢ ᴅɪᴘᴇʀᴊᴜᴀʟʙᴇʟɪᴋᴀɴ!'
const SHORT = 'ᴄᴏᴅᴇᴅ ʙʏ ᴅʜᴀɴʏʏ • ʏᴜᴊɪ ɪᴛᴀᴅᴏʀɪ'
const SIG = 'd5635df73459833b1f0068a596f5cd6601b2c230a3f7b5569a4d2eaec660cc57'

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex')

export function verifyIntegrity() {
  if (sha(`${BLOCK}|${WARN}|${SHORT}|${NUMBER}`) !== SIG) {
    console.error('\n[ʏᴜᴊɪ ɪᴛᴀᴅᴏʀɪ] Credit developer telah diubah / dihapus.')
    console.error('Script ini tidak boleh dimodifikasi pada bagian credit. Kembalikan file lib/.core/guard.js ke aslinya.\n')
    process.exit(1)
  }
}
verifyIntegrity()

export const DEV = Object.freeze({ number: NUMBER, credit: BLOCK, warning: WARN, short: SHORT })

export function isDeveloper(ids = []) {
  return ids.some((i) => String(i).split('@')[0].split(':')[0] === NUMBER)
}

const greeted = new Set()

// Pengenalan developer otomatis: bot menyapa developer script sekali per chat.
export async function greetDeveloper(ctx) {
  if (!ctx.isDev || greeted.has(ctx.chat)) return
  greeted.add(ctx.chat)
  const text =
    `✧ *ᴅᴇᴠᴇʟᴏᴘᴇʀ ᴅɪᴋᴇɴᴀʟɪ* ✧\n\n` +
    `ʜᴀʟᴏ ᴅʜᴀɴʏʏ, ᴀᴋᴜ ʙᴏᴛ ʜᴀsɪʟ ᴋᴀʀʏᴀᴍᴜ.\n` +
    `ᴘʀᴏᴊᴇᴋ : ʏᴜᴊɪ ɪᴛᴀᴅᴏʀɪ\n` +
    `ᴋᴇᴛɪᴋ *${ctx.prefixes[0]}devstatus* ᴜɴᴛᴜᴋ ʟɪʜᴀᴛ sᴛᴀᴛᴜs.`
  await ctx.sock.sendMessage(ctx.chat, { text, mentions: [ctx.senderJid] }, { quoted: ctx.m })
}

// Perintah bawaan inti (tidak berada di plugin).
export async function coreCommand(ctx) {
  verifyIntegrity()
  const { command, sock, chat } = ctx
  if (['dev', 'developer', 'credit', 'credits'].includes(command)) {
    await sock.sendMessage(
      chat,
      { text: `${BLOCK}\n\n${WARN}`, contextInfo: ctx.adContext({ large: false }) },
      { quoted: ctx.fake }
    )
    return true
  }
  if (command === 'devstatus' && ctx.isDev) {
    const s = ctx.stats()
    await sock.sendMessage(
      chat,
      {
        text:
          `✧ *ᴅᴇᴠ sᴛᴀᴛᴜs* ✧\n\n` +
          `• ʙᴏᴛ     : ${ctx.config.botName}\n` +
          `• ᴍᴏᴅᴇ    : ${ctx.config.mode}\n` +
          `• ᴘʟᴜɢɪɴ  : ${s.plugins} (${s.commands} ᴄᴍᴅ)\n` +
          `• ɴᴏᴅᴇ    : ${process.version}\n` +
          `• ᴜᴘᴛɪᴍᴇ  : ${s.uptime}\n\n` +
          `ᴋᴇᴛᴇʀᴀɴɢᴀɴ: ᴅᴇᴠ ᴛɪᴅᴀᴋ ᴍᴇɴᴅᴀᴘᴀᴛ ʜᴀᴋ ᴏᴡɴᴇʀ ᴅɪ ʙᴏᴛ ᴏʀᴀɴɢ ʟᴀɪɴ.`
      },
      { quoted: ctx.m }
    )
    return true
  }
  return false
      }
