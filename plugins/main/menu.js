// 📜 MENU - imagen/mp4 (gifPlayback) + audio, botones, lista de categorías
import config from '../../config.js'
import { isVideoUrl, getMedia } from '../../lib/helpers.js'
import ui from '../../lib/ui.js'

const META = {
  main: { icon: '✦', desc: 'Menú e info del bot' },
  owner: { icon: '👑', desc: 'Solo para el owner del bot' },
  group: { icon: '👥', desc: 'Administrar grupo' },
  tools: { icon: '🛠', desc: 'Herramientas' },
  cpanel: { icon: '🖥', desc: 'Panel Pterodactyl' }
}
const ORDER = Object.keys(META)
const rank = (k) => (ORDER.includes(k) ? ORDER.indexOf(k) : 99)

function categories(plugins) {
  const cats = {}
  for (const p of plugins.values()) {
    if (!p.run || p.hidden) continue
    const cat = p.category || p.tags?.[0] || 'main'
    ;(cats[cat] ||= []).push(...(p.help || p.cmd?.slice(0, 1) || []))
  }
  return Object.fromEntries(Object.entries(cats).sort((a, b) => rank(a[0]) - rank(b[0])))
}

const block = (title, items, prefix) =>
  `╭─「 ${ctxTitle(title)} 」\n` + items.map((i) => `│ ◦ ${prefix}${i}`).join('\n') + `\n╰──────────────\n`

const SMALL = { main: 'ᴍᴀɪɴ', owner: 'ᴏᴡɴᴇʀ', group: 'ɢʀᴜᴘᴏ', tools: 'ᴛᴏᴏʟs', cpanel: 'ᴄᴘᴀɴᴇʟ' }
const ctxTitle = (t) => SMALL[t] || t.toUpperCase()

function header(ctx) {
  return (
    `╭─「 ${config.botName} 」\n` +
    `│ ✧ ʜᴏʟᴀ    : @${ctx.sender}\n` +
    `│ ✧ ᴍᴏᴅᴏ    : ${config.mode}\n` +
    `│ ✧ ᴘʀᴇғɪᴊᴏ : ${ctx.prefixes.join(' ')}\n` +
    `│ ✧ ᴛɪᴇᴍᴘᴏ ᴀᴄᴛɪᴠᴏ : ${ctx.runtime(process.uptime())}\n` +
    `╰──────────────\n\n`
  )
}
async function show(ctx, text, withAudio) {
  const { sock, chat, fake } = ctx
  const p0 = ctx.prefixes[0]
  const cats = categories(ctx.plugins)
  const buttons = [
    {
      text: '☰ Elegir Categoría',
      list: {
        sections: [
          {
            title: 'Categoría de Menú',
            rows: Object.keys(cats).map((c) => ({
              header: META[c]?.icon || '✧',
              title: c.toUpperCase(),
              description: META[c]?.desc || `Menú ${c}`,
              id: `${p0}menu ${c}`
            }))
          }
        ]
      }
    },
    { id: `${p0}allmenu`, text: '📜 Todo el Menú' },
    { url: config.channel.url, text: '📢 Canal' }
  ]

  const buf = await getMedia(config.menuMedia)
  const media = buf ? (isVideoUrl(config.menuMedia) ? { video: buf } : { image: buf }) : {}

  // Fake que lo ven TODOS: dice que es del bot, no del owner
  // Así WhatsApp no lo tumba en otros números
  const botJid = sock.user?.id || sock.user?.jid
  const fakeParaTodos = {
    key: {
      remoteJid: chat,
      fromMe: false,
      id: 'YUJI-MENU-' + Date.now(),
      participant: botJid
    },
    message: {
      conversation: `✦ ${config.botName} ✦`
    },
    pushName: config.botName,
    participant: botJid
  }

  // adContext con el nombre del bot, no con "Contacto: YUJI ITADORI"
  const ad = ctx.adContext ? ctx.adContext({ large: false }) : {}
  if (ad?.externalAdReply) {
    ad.externalAdReply.title = config.botName
    ad.externalAdReply.body = 'ᴍᴇɴᴜ ᴘʀɪɴᴄɪᴘᴀʟ'
    ad.externalAdReply.showAdAttribution = false
  }

  const contextInfo = { mentionedJid: [ctx.senderJid], ...ad }
  const opts = { quoted: fakeParaTodos }

  // 1) MENÚ COMPLETO: mensaje normal, lo ven TODOS
  try {
    if (buf) await ctx.sendMedia(sock, chat, { ...media, text, contextInfo }, opts)
    else await sock.sendMessage(chat, { text, mentions: [ctx.senderJid], contextInfo }, opts)
  } catch (e) {
    ui.err('Error al enviar el menú:', e.message)
    await sock.sendMessage(chat, { text, mentions: [ctx.senderJid] }, { quoted: ctx.m })
  }

  // 2) BOTONES: mensaje aparte; si falla no rompe el menú
  if (config.useButtons) {
    try {
      await ctx.sendButtons(
        sock,
        chat,
        { text: `☰ *${config.botName}*\nElige una opción:`, footer: 'ᴍᴇɴᴜ', buttons, contextInfo: { mentionedJid: [ctx.senderJid] } },
        opts
      )
    } catch (e) {
      ui.warn('Botones del menú fallaron:', e.message)
    }
  }

  if (withAudio && config.sendMenuAudio && config.menuAudio) {
    try {
      const audio = await getMedia(config.menuAudio)
      await sock.sendMessage(chat, { audio: audio || { url: config.menuAudio }, mimetype: 'audio/mpeg', ptt: false }, opts)
    } catch (e) {
      ui.warn('Audio del menú falló:', e.message)
    }
  }
}
export default {
  cmd: ['menu', 'help', 'start', 'allmenu'],
  tags: ['main'],
  help: ['menu', 'menu <categoria>', 'allmenu', 'dev'],
  async run(ctx) {
    const p0 = ctx.prefixes[0]
    const cats = categories(ctx.plugins)

    const want = ctx.args[0]?.toLowerCase()
    if (want && cats[want]) {
      const t = header(ctx) + `${META[want]?.icon || '✧'} _${META[want]?.desc || want}_\n\n` + block(want, [...new Set(cats[want])], p0)
      return show(ctx, t, false)
    }

    let t = header(ctx) + `╭─「 ʟɪsᴛᴀ ᴅᴇʟ ᴍᴇɴᴜ 」\n`
    for (const c of Object.keys(cats)) t += `│ ${META[c]?.icon || '✧'} ${p0}menu ${c}  _(${new Set(cats[c]).size})_\n`
    t += `│ 📜 ${p0}allmenu\n│ 👤 ${p0}dev\n╰──────────────\n\n`
    t += `ᴇʟɪɢᴇ ᴜɴᴀ ᴄᴀᴛᴇɢᴏʀɪᴀ ᴇɴ ᴇʟ ʙᴏᴛᴏ́ɴ ᴏ ᴇsᴄʀɪʙᴇ ᴇʟ ᴄᴏᴍᴀɴᴅᴏ.`
    return show(ctx, t, true)
  }
    }
