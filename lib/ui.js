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

// 🎮 Tampilan console bergaya pixel (apel & anggur) - ringkas, muat di layar panel (±36 kolom)
const COLOR = !process.env.NO_COLOR
const W = 36
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const fg = (h, s) => {
  if (!COLOR) return s
  const [r, g, b] = hex(h)
  return `\x1b[38;2;${r};${g};${b}m${s}\x1b[0m`
}
const fgbg = (f, b, s) => {
  if (!COLOR) return s
  const [r, g, bl] = hex(f)
  const [r2, g2, b2] = hex(b)
  return `\x1b[38;2;${r};${g};${bl};48;2;${r2};${g2};${b2}m${s}\x1b[0m`
}

const C = { red: '#e63946', white: '#f1f1f1', gray: '#8d99ae', dark: '#4a4e57', warn: '#ffb703' }
const PAL = { r: '#e63946', R: '#ff8fa3', s: '#8b5a2b', l: '#4caf50', p: '#7b2cbf', P: '#b388eb' }

// Setengah-blok: 1 karakter = 2 pixel vertikal → pixel jadi persegi & sangat ringkas.
// grid: array string, '.' / ' ' = kosong, huruf lain = kunci warna di `colors`.
function pixels(grid, colors) {
  const rows = grid.length % 2 ? [...grid, ''] : grid
  const width = Math.max(...rows.map((r) => r.length))
  const at = (y, x) => {
    const c = rows[y]?.[x]
    return c && c !== '.' && c !== ' ' ? colors[c] : null
  }
  const out = []
  for (let y = 0; y < rows.length; y += 2) {
    let line = ''
    for (let x = 0; x < width; x++) {
      const t = at(y, x)
      const b = at(y + 1, x)
      if (!t && !b) line += ' '
      else if (t && !b) line += fg(t, '▀')
      else if (!t && b) line += fg(b, '▄')
      else if (t === b) line += fg(t, '█')
      else line += fgbg(t, b, '▀')
    }
    out.push(line)
  }
  return out
}

const APPLE = ['...s.l..', '...sll..', '.rrrrrr.', 'rrRrrrrr', 'rrRrrrrr', 'rrrrrrrr', '.rrrrrr.', '..rr.rr.']
const GRAPE = ['...s.l..', '...sll..', 'ppPppPpp', 'pPpppPpp', '.ppPpppp', '..pppPp.', '...ppp..', '....p...']

// font pixel 3x5
const FONT = {
  Y: ['X.X', 'X.X', '.X.', '.X.', '.X.'],
  U: ['X.X', 'X.X', 'X.X', 'X.X', 'XXX'],
  J: ['..X', '..X', '..X', 'X.X', 'XXX'],
  I: ['XXX', '.X.', '.X.', '.X.', 'XXX'],
  T: ['XXX', '.X.', '.X.', '.X.', '.X.'],
  A: ['XXX', 'X.X', 'XXX', 'X.X', 'X.X'],
  D: ['XX.', 'X.X', 'X.X', 'X.X', 'XX.'],
  O: ['XXX', 'X.X', 'X.X', 'X.X', 'XXX'],
  R: ['XX.', 'X.X', 'XX.', 'X.X', 'X.X']
}
function word(text, color) {
  const grid = ['', '', '', '', '']
  ;[...text].forEach((ch, i) => {
    for (let y = 0; y < 5; y++) grid[y] += (i ? '.' : '') + FONT[ch][y].replace(/X/g, 'X')
  })
  return pixels(grid, { X: color })
}

const visible = (s) => s.replace(/\x1b\[[0-9;]*m/g, '')
const center = (s, w = W) => {
  const pad = Math.max(0, w - visible(s).length)
  const left = Math.floor(pad / 2)
  return ' '.repeat(left) + s + ' '.repeat(pad - left)
}

export function banner(botName, creator) {
  const apple = pixels(APPLE, PAL) // 4 baris x 8 kolom
  const grape = pixels(GRAPE, PAL)
  const yuji = word('YUJI', C.red) // 3 baris x 15 kolom
  const itadori = word('ITADORI', C.white) // 3 baris x 27 kolom
  console.log('')
  for (let i = 0; i < 4; i++) {
    const mid = yuji[i - 0] ?? ''
    console.log(center(apple[i] + '  ' + (yuji[i] !== undefined ? yuji[i] : ' '.repeat(15)) + '  ' + grape[i]))
    void mid
  }
  for (const l of itadori) console.log(center(l))
  console.log('')
  console.log(center(fg(C.red, '▀▄▀▄') + ' ' + fg(C.white, botName) + ' ' + fg(C.red, '▄▀▄▀')))
  console.log(center(fg(C.gray, creator)))
  console.log('')
}

const dot = (c) => fg(c, '▪')
export const info = (...a) => console.log(dot(C.gray), ...a)
export const ok = (...a) => console.log(dot(C.white), ...a)
export const warn = (...a) => console.log(dot(C.warn), ...a)
export const err = (...a) => console.error(dot(C.red), ...a)
export const prompt = (q) => `${fg(C.red, '▌')} ${q}`

const cut = (s, n) => (String(s).length > n ? String(s).slice(0, n - 1) + '…' : String(s))

// Info pengguna yang memakai bot (tampil setiap command dijalankan)
export function cmd({ command, name, number, group, count, isNew, role }) {
  const tag = role ? fg(C.warn, ` [${role.toUpperCase()}]`) : ''
  const nw = isNew ? fg(C.red, ' ★BARU') : ''
  console.log(fg(C.red, '▸') + ' ' + fg(C.white, command) + fg(C.dark, ` #${count}`) + nw)
  console.log(fg(C.dark, '  ┊ ') + fg(C.gray, `${cut(name, 18)}`) + tag)
  console.log(fg(C.dark, '  ┊ ') + fg(C.gray, `+${number}`))
  console.log(fg(C.dark, '  ┗ ') + fg(C.gray, group ? `grup: ${cut(group, 24)}` : 'chat pribadi'))
}

export function pairing(code) {
  const c = String(code).match(/.{1,4}/g)?.join('-') || String(code)
  const w = 24
  const line = (t) => fg(C.red, '█') + center(t, w) + fg(C.red, '█')
  console.log('')
  console.log(fg(C.red, '▄'.repeat(w + 2)))
  console.log(line(fg(C.gray, 'PAIRING CODE')))
  console.log(line(fg(C.white, c)))
  console.log(fg(C.red, '▀'.repeat(w + 2)))
  console.log(fg(C.gray, 'WA → Perangkat tertaut'))
  console.log(fg(C.gray, '→ Tautkan dgn nomor telepon'))
  console.log('')
}

export default { banner, info, ok, warn, err, cmd, prompt, pairing }
