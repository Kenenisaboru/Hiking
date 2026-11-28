/**
 * Optional Telegram notification utility:
 * Sends real-time alert to organizer when a student submits payment
 */
export async function sendTelegramNotification({ fullName, amount, method, reference, phone }) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    // Silently skip if not configured
    return;
  }

  const text = `🏕 *New Trip Payment Submitted!*\n\n` +
    `👤 *Student:* ${fullName}\n` +
    `📞 *Phone:* ${phone}\n` +
    `💰 *Amount:* ${amount} ETB\n` +
    `💳 *Method:* ${method}\n` +
    `🔢 *Reference:* \`${reference}\`\n\n` +
    `_Check the Organizer Admin Portal to approve or review screenshot._`;

  try {
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'Markdown',
      }),
    });
  } catch (err) {
    console.warn('[Telegram Alert Failed]:', err.message);
  }
}
