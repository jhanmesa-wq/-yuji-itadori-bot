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

// ⚠️ Credit pada kartu welcome/goodbye JANGAN DIHAPUS & DILARANG DIPERJUALBELIKAN.
import fs from 'fs'
import path from 'path'
import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas'
import config from '../config.js'
import { fetchBuffer } from './helpers.js'

// daftarkan font opsional dari assets/fonts (*.ttf / *.otf)
try {
  const fd = path.resolve('assets/fonts')
  for (const f of fs.readdirSync(fd)) {
    if (/\.(ttf|otf)$/i.test(f)) GlobalFonts.registerFromPath(path.join(fd, f), 'YujiFont')
  }
} catch {}
const FONT = 'YujiFont, sans-serif'

const RED = '#c1121f'
const DARK_RED = '#7a0b13'
const BLACK = '#0a0a0a'
const GRAY = '#2b2b2b'
const LIGHT_GRAY = '#9a9a9a'
const WHITE = '#f5f5f5'

async function loadAny(src) {
  if (!src) return null
  try {
    if (/^https?:\/\//i.test(src)) return await loadImage(await fetchBuffer(src))
    const p = path.resolve(src)
    if (fs.existsSync(p)) return await loadImage(fs.readFileSync(p))
  } catch {}
  return null
}

function fit(ctx, text, maxW) {
  let t = String(text)
  while (ctx.measureText(t).width > maxW && t.length > 3) t = t.slice(0, -2)
  return t === String(text) ? t : t.trimEnd() + '…'
}

function defaultAvatar(ctx, cx, cy, r) {
  ctx.fillStyle = GRAY
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = LIGHT_GRAY
  ctx.beginPath(); ctx.arc(cx, cy - r * 0.18, r * 0.34, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.62, r * 0.55, r * 0.38, 0, Math.PI, 0); ctx.fill()
}

export async function makeCard({ type = 'welcome', name = 'User', groupName = 'Group', count = 0, avatarUrl = null }) {
  const W = 1200, H = 500
  const canvas = createCanvas(W, H)
  const ctx = canvas.getContext('2d')

  // latar hitam → abu gelap
  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, BLACK); bg.addColorStop(1, '#1b1b1b')
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H)

  // slash merah & abu (diagonal)
  ctx.fillStyle = RED
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(430, 0); ctx.lineTo(250, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill()
  ctx.fillStyle = DARK_RED
  ctx.beginPath(); ctx.moveTo(430, 0); ctx.lineTo(470, 0); ctx.lineTo(290, H); ctx.lineTo(250, H); ctx.closePath(); ctx.fill()
  ctx.fillStyle = GRAY
  ctx.beginPath(); ctx.moveTo(470, 0); ctx.lineTo(560, 0); ctx.lineTo(380, H); ctx.lineTo(290, H); ctx.closePath(); ctx.fill()
  ctx.fillStyle = WHITE
  ctx.beginPath(); ctx.moveTo(560, 0); ctx.lineTo(572, 0); ctx.lineTo(392, H); ctx.lineTo(380, H); ctx.closePath(); ctx.fill()

  // glow karakter (kanan)
  const glow = ctx.createRadialGradient(1000, 270, 20, 1000, 270, 320)
  glow.addColorStop(0, 'rgba(193,18,31,0.55)'); glow.addColorStop(1, 'rgba(193,18,31,0)')
  ctx.fillStyle = glow; ctx.fillRect(600, 0, 600, H)

  // karakter welcome / goodbye (config.characterWelcome / characterGoodbye)
  const chara = await loadAny(type === 'welcome' ? config.characterWelcome : config.characterGoodbye)
  if (chara) {
    const h = H - 20
    const w = (chara.width / chara.height) * h
    ctx.drawImage(chara, W - w - 10, H - h, w, h)
  }

  // teks besar samar
  const label = type === 'welcome' ? 'WELCOME' : 'GOODBYE'
  ctx.font = `120px ${FONT}`
  ctx.fillStyle = 'rgba(255,255,255,0.05)'
  ctx.fillText(label, 610, 130)

  // avatar profil
  const cx = 170, cy = 250, r = 105
  ctx.beginPath(); ctx.arc(cx, cy, r + 14, 0, Math.PI * 2); ctx.fillStyle = BLACK; ctx.fill()
  ctx.lineWidth = 8; ctx.strokeStyle = WHITE; ctx.stroke()
  ctx.beginPath(); ctx.arc(cx, cy, r + 22, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = BLACK; ctx.stroke()
  ctx.save()
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip()
  const av = await loadAny(avatarUrl)
  if (av) ctx.drawImage(av, cx - r, cy - r, r * 2, r * 2)
  else defaultAvatar(ctx, cx, cy, r)
  ctx.restore()

  // teks utama
  const tx = 330
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = RED
  ctx.font = `30px ${FONT}`
  ctx.fillText(type === 'welcome' ? 'WELCOME' : 'GOODBYE', tx + 120, 170)

  ctx.fillStyle = WHITE
  ctx.font = `44px ${FONT}`
  ctx.fillText(fit(ctx, name, 400), tx + 120, 240)

  ctx.fillStyle = LIGHT_GRAY
  ctx.font = `28px ${FONT}`
  ctx.fillText(type === 'welcome' ? 'selamat datang di' : 'sampai jumpa dari', tx + 120, 285)

  ctx.fillStyle = WHITE
  ctx.font = `34px ${FONT}`
  ctx.fillText(fit(ctx, groupName, 400), tx + 120, 330)

  ctx.fillStyle = RED
  ctx.font = `26px ${FONT}`
  ctx.fillText(`MEMBER #${count}`, tx + 120, 375)

  // credit (jangan dihapus)
  ctx.fillStyle = LIGHT_GRAY
  ctx.font = `20px ${FONT}`
  ctx.fillText('YUJI ITADORI  |  Coded by Dhanyy  |  Project Ella-MD', 330 + 120, H - 28)

  return canvas.toBuffer('image/png')
}
