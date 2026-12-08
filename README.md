# EPRO — Vaucher sahifasi

Vaucher fonidagi ariza formasi (Ism, Telefon, Kompaniya). "Yuborish" bosilganda:

1. Ariza Netlify Function (`netlify/functions/lead.js`) orqali Telegram botga yuboriladi va bot uni sizning guruh/chatingizga tashlaydi.
2. Foydalanuvchi avtomatik ravishda Telegram guruhingizga yo'naltiriladi (u yerda "Qo'shilish" tugmasini bosadi).

## Sozlash (Netlify > Site configuration > Environment variables)

| O'zgaruvchi | Qiymat |
|---|---|
| `TELEGRAM_BOT_TOKEN` | @BotFather bergan token |
| `TELEGRAM_CHAT_ID` | Arizalar tushadigan guruh ID si (masalan `-1001234567890`). Botni shu guruhga qo'shing. |
| `TELEGRAM_GROUP_URL` | Foydalanuvchi yo'naltiriladigan guruh havolasi, masalan `https://t.me/epro_group` |
| `TELEGRAM_BOT_USERNAME` | (ixtiyoriy) bot username, `@` siz — "Botni ochish" tugmasi uchun |

Guruh ID sini bilish: botni guruhga qo'shib, guruhga biror xabar yozing, so'ng
`https://api.telegram.org/bot<TOKEN>/getUpdates` ni oching — `chat.id` qiymati kerak.
