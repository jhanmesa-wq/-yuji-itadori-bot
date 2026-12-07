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
import os from 'os'
import path from 'path'
import { spawnSync } from 'child_process'
import { dir } from './loader.js'
import { downloadContentFromMessage } from './baileys.js'

export const BACKUP_DIR = path.resolve('database/plugin-backups')

// "owner/halo" | "halo.js" -> { rel, full }, atau null jika nama tidak valid
export function resolveName(input) {
  const n = String(input || '').trim().replace(/\\/g, '/').replace(/\.js$/i, '').replace(/^\/+/, '')
  if (!/^[A-Za-z0-9_-]+(\/[A-Za-z0-9_-]+)*$/.test(n)) return null
  const full = path.join(dir, n + '.js')
  if (!full.startsWith(dir + path.sep)) return null
  return { rel: n + '.js', full }
}

// Cari plugin walau pengguna hanya menulis nama pendek (mis. "menu" untuk main/menu.js).
export function findPlugin(input, files) {
  const r = resolveName(input)
  if (!r) return null
  if (files.includes(r.rel)) return r
  const hit = files.filter((f) => f.split('/').pop() === r.rel.split('/').pop())
  return hit.length === 1 ? resolveName(hit[0]) : null
}

export function checkSyntax(code) {
  if (!/export\s+default/.test(code)) return 'kode harus memakai `export default { ... }`'
  const tmp = path.join(os.tmpdir(), `yuji-check-${process.pid}-${Date.now()}.mjs`)
  fs.writeFileSync(tmp, code)
  try {
    const r = spawnSync(process.execPath, ['--check', tmp], { encoding: 'utf8', timeout: 15000 })
    if (r.status !== 0) return (r.stderr || 'syntax error').split('\n').filter(Boolean).slice(0, 6).join('\n').replaceAll(tmp, 'plugin.js')
    return null
  } finally {
    fs.rmSync(tmp, { force: true })
  }
}

export function stash(rel) {
  const src = path.join(dir, rel)
  if (!fs.existsSync(src)) return null
  fs.mkdirSync(BACKUP_DIR, { recursive: true })
  const dst = path.join(BACKUP_DIR, `${rel.replace(/\//g, '__')}.${Date.now()}.bak`)
  fs.copyFileSync(src, dst)
  return dst
}

async function downloadDoc(doc) {
  const chunks = []
  for await (const c of await downloadContentFromMessage(doc, 'document')) chunks.push(c)
  return Buffer.concat(chunks)
}

// Sumber kode: file .js yang di-reply  >  teks yang di-reply  >  teks setelah nama plugin.
export async function getCode(ctx) {
  const q = ctx.quotedMsg
  let code = ''
  if (q?.documentMessage) code = (await downloadDoc(q.documentMessage)).toString('utf8')
  else if (q) code = q.conversation || q.extendedTextMessage?.text || q.imageMessage?.caption || ''
  if (!code) code = ctx.argText.slice((ctx.args[0] || '').length).trim()
  code = code.replace(/^```[a-z]*\n?/i, '').replace(/\n?```\s*$/, '').replace(/^﻿/, '')
  return code.trim() ? code.trim() + '\n' : ''
}
