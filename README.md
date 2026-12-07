# ʏᴜᴊɪ ɪᴛᴀᴅᴏʀɪ — WhatsApp Bot (ESM • Plugin Case)

Library: `@rexxhayanasi/elaina-baileys`

## Cara pakai
1. `npm install`
2. Edit `config.js` (nomor owner, pairingNumber, cpanel, dll)
3. `npm start` → login **hanya pakai pairing code** (nomor diisi di `config.js` atau ditanya di console)
4. Ketik `.menu`

## Fitur
- Menu simpel: gambar / **mp4 (gifPlayback)** + audio, button interaktif, list kategori, adReply, fake chat, airich
- Plugin per file di `plugins/` (hot reload saat file disimpan)
- Owner, Grup (welcome/goodbye canvas, antilink, kick, tagall, dll), Tools, CPanel Pterodactyl
- Console bergaya pixel (apel & anggur), login pairing code
- Welcome & Goodbye canvas: merah • abu-abu • hitam • putih + foto profil

## Gambar karakter (folder `assets/`)
- `yuji-welcome.png` → kartu welcome
- `yuji-goodbye.png` → kartu goodbye
- `yuji-react.webp` → stiker reaksi (kata pemicu di `config.js` → `reactionTriggers`, atau perintah `.yuji`)
Font opsional: taruh `.ttf` di `assets/fonts/`.

## Struktur plugin (satu file per fitur)
```
plugins/
  main/    menu, ping, runtime, reaction
  owner/   owner, mode, bc, join, leave, block, unblock, addreseller, delreseller, users,
           restart, backup, listplugin, saveplugin, gantiplugin, delplugin, getplugin,
           setbutton, buttontest
  group/   welcome, goodbye, setwelcome, setgoodbye, antilink, kick, add, promote, demote,
           tagall, hidetag, linkgc, resetlink, groupset, setname, setdesc, ginfo, listadmin, delete
  tools/   calc, base64, pass, tr, short, ssweb, getpp, hash, uuid, waktu
  cpanel/  cpanel, createpanel (1gb-10gb, unli), listpanel, listusr, delpanel, delusr
```
Nama folder = kategori di menu. Plugin baru otomatis muncul di menu dan di-reload tanpa restart.

```js
export default {
  cmd: ['halo'], tags: ['tools'], help: ['halo'],
  // owner: true, group: true, admin: true, botAdmin: true, private: true
  async run(ctx) { await ctx.reply('Halo!') }
}
```

## Kelola plugin lewat WhatsApp (khusus owner)
| Perintah | Fungsi |
|---|---|
| `.listplugin` / `.lp` | daftar plugin per kategori |
| `.saveplugin <kategori/nama>` / `.sfp` | simpan plugin baru (reply kode atau file .js) |
| `.gantiplugin <nama>` / `.gtp` | ganti isi plugin yang sudah ada (otomatis rollback bila gagal) |
| `.delplugin <nama>` / `.dfp` | hapus plugin (salinan disimpan di `database/plugin-backups`) |
| `.getplugin <nama>` / `.gp` | kirim file plugin |
| `.backup` / `.backup full` | kirim zip script ke chat pribadi (`full` ikut session) |

Kode dicek syntax-nya dulu sebelum disimpan, jadi plugin rusak tidak akan menjatuhkan bot.

## Button tidak muncul?
1. `.buttontest` → bot mengirim 3 pesan (relay, lib, legacy).
2. Lihat pesan mana yang punya tombol, lalu pasang: `.setbutton relay` (atau `lib` / `legacy`).

## Font
Kartu welcome/goodbye memakai `assets/fonts/YujiFont.ttf` (MADE Evolve Sans, lisensi: gratis untuk pemakaian pribadi saja).

## ⚠️ PERINGATAN
Credit developer **JANGAN DIHAPUS** dan script ini **DILARANG DIPERJUALBELIKAN**.
Mengubah credit (`lib/.core/guard.js`) akan membuat bot berhenti berjalan.

⟡━━━━━━━━━━━━━━━━━━⟡
     ᴅᴇᴠᴇʟᴏᴘᴇʀ ɪɴғᴏ
⟡━━━━━━━━━━━━━━━━━━⟡

✧ ᴄᴏᴅᴇᴅ ʙʏ  : ᴅʜᴀɴʏʏ
✧ ᴘʀᴏᴊᴇᴄᴛ   : ᴇʟʟᴀ-ᴍᴅ
✧ ᴄʀᴇᴅɪᴛ    : ᴅʜᴀɴʏʏ-ɪɴғɪɴɪᴛʏ
✧ sᴀʟᴜʀᴀɴ   : https://whatsapp.com/channel/0029Vb8VtwW3wtbAWrhIo01Z

⟡━━━━━━━━━━━━━━━━━━⟡
            Nomor : 6283857053843
⟡━━━━━━━━━━━━━━━━━━⟡
