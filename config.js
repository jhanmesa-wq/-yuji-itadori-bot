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

// ⚙️ CONFIG - ʏᴜᴊɪ ɪᴛᴀᴅᴏʀɪ
// Silakan ubah sesuai kebutuhan kamu.

export default {
  botName: 'ʏᴜᴊɪ ɪᴛᴀᴅᴏʀɪ',
  sessionName: 'session',

  // Login HANYA lewat pairing code.
  // Isi nomor bot di sini (contoh: '628xxxxxxxxxx'). Jika kosong, nomor akan ditanya di console.
  pairingNumber: '5193408ghh5947',

  // Owner bot (ganti dengan nomor kamu)
  owner: [{ number: '51934tth085947', name: 'Owner' }],

  prefix: ['.', '!', '#', '/'],
  mode: 'public', // 'public' | 'self'

  // Media menu. Jika berakhiran .mp4 maka dikirim sebagai video gifPlayback
  menuMedia: 'https://u.pone.rs/qkuvwaeq.jpg',
  menuAudio: 'https://u.pone.rs/ezptfxxo.mp3',
  sendMenuAudio: true,

  // Tampilan
  useButtons: true, // menu pakai button (interactive)
  airich: false, // tanda AI rich pada balasan teks biasa (opsional). Menu button di chat pribadi otomatis berlabel AI.
  // Mode button: 'text' (aman, menu pasti muncul) | 'relay' | 'lib' | 'legacy' | 'auto'.
  // Cari yang berfungsi dengan .buttontest lalu pasang lewat .setbutton relay|lib|legacy
  buttonMode: 'text',
  adReply: true, // thumbnail besar (externalAdReply)
  fakeChat: 'verif', // 'kontak' | 'troli' | 'verif' | 'none'

  channel: {
    name: 'ʏᴜᴊɪ ɪᴛᴀᴅᴏʀɪ',
    url: 'https://whatsapp.com/channel/0029Vb8VtwW3wtbAWrhIo01Z'
  },

  // Welcome / Goodbye canvas (gambar karakter, PNG transparan)
  characterWelcome: './assets/yuji-welcome.png',
  characterGoodbye: './assets/yuji-goodbye.png',

  // Reaksi stiker Yuji (otomatis saat ada kata pemicu, atau perintah .yuji)
  reaction: true,
  reactionSticker: './assets/yuji-react.webp',
  reactionTriggers: ['yuji', 'itadori', 'makasih', 'mantap', 'semangat'],
  reactionCooldown: 60, // detik per chat

  // Panel Pterodactyl
  cpanel: {
    domain: '', // https://panel.domainkamu.com
    apikey: '', // PTLA (application api key)
    capikey: '', // PTLC (client api key)
    nest: 5,
    egg: 15,
    location: 1,
    // nomor reseller yang boleh membuat panel (selain owner)
    resellers: []
  },

  messages: {
    wait: '⏳ Sebentar ya...',
    owner: '❌ Fitur ini khusus *Owner*.',
    group: '❌ Fitur ini hanya bisa dipakai di *Grup*.',
    private: '❌ Fitur ini hanya bisa dipakai di *Chat Pribadi*.',
    admin: '❌ Fitur ini khusus *Admin Grup*.',
    botAdmin: '❌ Jadikan bot sebagai *Admin* dulu.'
  }
}
