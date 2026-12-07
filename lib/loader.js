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

import fs from 'fs'
import path from 'path'
import { pathToFileURL } from 'url'
import ui from './ui.js'

export const dir = path.resolve('plugins')
export const plugins = new Map() // "kategori/nama.js" -> plugin
export const commands = new Map() // cmd -> plugin

export function walk(base = dir, rel = '') {
  const out = []
  for (const e of fs.readdirSync(path.join(base, rel), { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue
    const r = rel ? `${rel}/${e.name}` : e.name
    if (e.isDirectory()) out.push(...walk(base, r))
    else if (e.name.endsWith('.js')) out.push(r)
  }
  return out.sort()
}

export function rebuild() {
  commands.clear()
  for (const p of plugins.values()) {
    for (const c of p.cmd || []) {
      const k = c.toLowerCase()
      if (commands.has(k) && commands.get(k) !== p) ui.warn(`command "${k}" ganda: ${commands.get(k).file} & ${p.file}`)
      commands.set(k, p)
    }
  }
}

// Mengembalikan null bila berhasil, atau pesan error.
export async function loadFile(rel) {
  try {
    const mod = await import(pathToFileURL(path.join(dir, rel)).href + '?t=' + Date.now())
    const plugin = mod.default
    if (!plugin || (typeof plugin.run !== 'function' && typeof plugin.before !== 'function'))
      return 'plugin harus punya export default dengan run() atau before()'
    plugin.file = rel
    plugin.category = rel.includes('/') ? rel.split('/')[0] : (plugin.tags?.[0] || 'main')
    plugins.set(rel, plugin)
    return null
  } catch (e) {
    plugins.delete(rel)
    ui.err(`gagal memuat ${rel}:`, e.message)
    return e.message
  }
}

export async function reloadPlugin(rel) {
  const err = await loadFile(rel)
  rebuild()
  return err
}

export function removePlugin(rel) {
  plugins.delete(rel)
  rebuild()
}

export async function loadAll() {
  plugins.clear()
  fs.mkdirSync(dir, { recursive: true })
  for (const f of walk()) await loadFile(f)
  rebuild()
  ui.info(`${plugins.size} plugin • ${commands.size} command dimuat`)
}

// Hot reload: cek perubahan tiap 2 detik (lebih andal daripada fs.watch di panel/container).
export function watch() {
  const stamp = new Map(walk().map((f) => [f, fs.statSync(path.join(dir, f)).mtimeMs]))
  setInterval(async () => {
    try {
      const now = new Map(walk().map((f) => [f, fs.statSync(path.join(dir, f)).mtimeMs]))
      let changed = false
      for (const [f, t] of now) {
        if (stamp.get(f) !== t) {
          await loadFile(f)
          ui.info(`reload ${f}`)
          changed = true
        }
      }
      for (const f of stamp.keys()) {
        if (!now.has(f)) {
          plugins.delete(f)
          ui.info(`hapus ${f}`)
          changed = true
        }
      }
      stamp.clear()
      for (const [f, t] of now) stamp.set(f, t)
      if (changed) rebuild()
    } catch {}
  }, 2000).unref()
}
