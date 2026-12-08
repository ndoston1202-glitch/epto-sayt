// Netlify Function: formadan kelgan arizani Telegram botga yuboradi.
// Bot tokeni faqat serverda saqlanadi (brauzerga chiqmaydi).
//
// Netlify > Site configuration > Environment variables:
//   TELEGRAM_BOT_TOKEN    — @BotFather bergan token
//   TELEGRAM_CHAT_ID      — arizalar tushadigan guruh/chat ID (masalan: -1001234567890)
//   TELEGRAM_GROUP_URL    — foydalanuvchi qo'shiladigan guruh havolasi (https://t.me/...)
//   TELEGRAM_BOT_USERNAME — bot username, @ belgisisiz (ixtiyoriy)

const esc = (s) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .slice(0, 200);

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { ok: false, error: 'Method not allowed' });

  const { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, TELEGRAM_GROUP_URL, TELEGRAM_BOT_USERNAME } = process.env;
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.error('TELEGRAM_BOT_TOKEN yoki TELEGRAM_CHAT_ID sozlanmagan');
    return json(500, { ok: false, error: 'Server sozlanmagan' });
  }

  let data;
  try {
    data = JSON.parse(event.body || '{}');
  } catch {
    return json(400, { ok: false, error: 'Noto‘g‘ri so‘rov' });
  }

  const groupUrl = TELEGRAM_GROUP_URL || '';
  const botUrl = TELEGRAM_BOT_USERNAME ? `https://t.me/${TELEGRAM_BOT_USERNAME}?start=vaucher` : '';

  // Spam-bot tuzog'i to'ldirilgan bo'lsa — jim muvaffaqiyat qaytaramiz
  if (data.website) return json(200, { ok: true, groupUrl, botUrl });

  const name = String(data.name || '').trim();
  const phone = String(data.phone || '').replace(/[^\d+]/g, '');
  const company = String(data.company || '').trim();

  if (name.length < 2 || !/^\+998\d{9}$/.test(phone)) {
    return json(400, { ok: false, error: 'Ism yoki telefon noto‘g‘ri' });
  }

  const date = new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent' });
  const text = [
    '🎟 <b>Yangi ariza — Vaucher (3 oy bepul)</b>',
    '',
    `👤 <b>Ism:</b> ${esc(name)}`,
    `📞 <b>Telefon:</b> ${esc(phone)}`,
    `🏢 <b>Kompaniya:</b> ${esc(company) || '—'}`,
    `🕒 <b>Vaqt:</b> ${esc(date)}`,
  ].join('\n');

  try {
    const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text, parse_mode: 'HTML' }),
    });
    const tg = await res.json();
    if (!tg.ok) {
      console.error('Telegram xatosi:', tg.description);
      return json(502, { ok: false, error: 'Telegramga yuborilmadi' });
    }
  } catch (err) {
    console.error('Telegram bilan aloqa xatosi:', err);
    return json(502, { ok: false, error: 'Telegramga yuborilmadi' });
  }

  return json(200, { ok: true, groupUrl, botUrl });
};
