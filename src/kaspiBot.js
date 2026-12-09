// Kaspi payment through a Telegram bot.
//
// 1) Customer chooses "Kaspi" -> order is created with status 'awaiting_payment'
// 2) notifyKaspiOrder() sends the shop owner a Telegram message: phone, cart, total + buttons
// 3) Owner sends a Kaspi invoice to that phone, customer pays
// 4) Owner presses "✅ Оплатил" -> order becomes 'paid' (or "❌ Отменить" -> 'cancelled')
// 5) Not paid in KASPI_PAY_MINUTES -> order is cancelled automatically, stock is given back
//
// Settings in .env:  TELEGRAM_BOT_TOKEN, TELEGRAM_ADMIN_CHAT_ID
// Without them the site still works, the bot is just switched off.
const pool = require('./db');
const { changeStatus } = require('./orderService');

const KASPI_PAY_MINUTES = Number(process.env.KASPI_PAY_MINUTES) || 5; // time to pay, in minutes
const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const ADMIN_CHAT_ID = String(process.env.TELEGRAM_ADMIN_CHAT_ID || '');
const botEnabled = Boolean(TOKEN && ADMIN_CHAT_ID);

// call any Telegram Bot API method, e.g. tg('sendMessage', { chat_id, text })
async function tg(method, body) {
  const res = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(`Telegram ${method}: ${data.description}`);
  return data.result;
}

// run fn(client) inside one transaction
async function inTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

// change status only if the order is still waiting for payment
// returns the old status (so we know if something changed)
function finishKaspiOrder(orderId, to) {
  return inTransaction(async (client) => {
    const { rows } = await client.query(
      'SELECT status FROM orders WHERE order_id = $1 FOR UPDATE', [orderId]
    );
    if (!rows.length) return null;
    if (rows[0].status === 'awaiting_payment') await changeStatus(client, orderId, to);
    return rows[0].status;
  });
}

// ---------- 1. message to the shop owner about a new Kaspi order ----------
async function notifyKaspiOrder(orderId) {
  if (!botEnabled) {
    console.log(`[kaspi] order #${orderId} is waiting for payment (Telegram bot is off: no token in .env)`);
    return;
  }

  const { rows: [o] } = await pool.query(
    `SELECT o.order_id, o.total_amount, c.full_name, c.phone, a.city, a.street, a.apartment
       FROM orders o
       JOIN customers c USING (customer_id)
       JOIN addresses a USING (address_id)
      WHERE o.order_id = $1`,
    [orderId]
  );
  const { rows: items } = await pool.query(
    `SELECT p.name, oi.quantity, oi.unit_price
       FROM order_items oi JOIN products p USING (product_id)
      WHERE oi.order_id = $1 ORDER BY p.name`,
    [orderId]
  );

  const money = (n) => Number(n).toLocaleString('ru-RU') + ' ₸';
  const list = items
    .map((i) => `• ${i.name} × ${i.quantity} = ${money(i.unit_price * i.quantity)}`)
    .join('\n');

  const text =
    `🧾 Новый заказ #${o.order_id} — оплата Kaspi\n\n` +
    `Выставь счёт на номер: ${o.phone}\n` +
    `Клиент: ${o.full_name}\n` +
    `Адрес: ${o.city}, ${o.street}${o.apartment ? ', кв. ' + o.apartment : ''}\n\n` +
    `${list}\n\n` +
    `Итого: ${money(o.total_amount)}\n` +
    `⏳ Клиент должен оплатить за ${KASPI_PAY_MINUTES} минут`;

  await tg('sendMessage', {
    chat_id: ADMIN_CHAT_ID,
    text,
    reply_markup: {
      inline_keyboard: [[
        { text: '✅ Оплатил', callback_data: `paid:${o.order_id}` },
        { text: '❌ Отменить', callback_data: `cancelled:${o.order_id}` },
      ]],
    },
  });
}

// customer pressed "Оплатил" on the site -> remind the owner to check Kaspi
async function notifyCustomerPressedPaid(orderId) {
  if (!botEnabled) return;
  await tg('sendMessage', {
    chat_id: ADMIN_CHAT_ID,
    text: `💬 Клиент нажал «Оплатил» по заказу #${orderId}.\nПроверь Kaspi и нажми ✅ Оплатил в сообщении заказа выше.`,
  });
}

// ---------- 2. owner pressed a button ----------
async function handleButton(q) {
  if (String(q.message.chat.id) !== ADMIN_CHAT_ID) {
    return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Нет доступа' });
  }

  const [action, id] = q.data.split(':'); // "paid:15" -> ["paid", "15"]
  const orderId = Number(id);
  const oldStatus = await finishKaspiOrder(orderId, action);

  let line;
  if (oldStatus === null) line = '⚠️ Заказ не найден';
  else if (oldStatus !== 'awaiting_payment') line = `⚠️ Уже нельзя: заказ в статусе "${oldStatus}"`;
  else line = action === 'paid' ? '✅ Оплачен — клиент видит это на сайте' : '❌ Отменён';

  await tg('answerCallbackQuery', { callback_query_id: q.id, text: line });
  // add the result to the message and remove the buttons
  await tg('editMessageText', {
    chat_id: q.message.chat.id,
    message_id: q.message.message_id,
    text: `${q.message.text}\n\n${line}`,
  });
}

// ---------- 3. cancel orders that were not paid in time ----------
async function cancelExpiredOrders() {
  const { rows } = await pool.query(
    `SELECT order_id FROM orders
      WHERE status = 'awaiting_payment'
        AND order_date < NOW() - make_interval(mins => $1)`,
    [KASPI_PAY_MINUTES]
  );
  for (const { order_id } of rows) {
    const oldStatus = await finishKaspiOrder(order_id, 'cancelled');
    if (oldStatus === 'awaiting_payment' && botEnabled) {
      await tg('sendMessage', {
        chat_id: ADMIN_CHAT_ID,
        text: `⏰ Заказ #${order_id} отменён: не оплачен за ${KASPI_PAY_MINUTES} минут`,
      });
    }
  }
}

// ---------- start: called once from server.js ----------
function startKaspiBot() {
  // every 20 seconds check for expired orders (works even without the bot)
  setInterval(() => cancelExpiredOrders().catch((e) => console.error('[kaspi]', e.message)), 20 * 1000);

  if (!botEnabled) {
    console.log('[kaspi] Telegram bot is off: add TELEGRAM_BOT_TOKEN and TELEGRAM_ADMIN_CHAT_ID to .env');
    return;
  }

  // long polling: ask Telegram for new button presses again and again
  let offset = 0;
  (async function poll() {
    while (true) {
      try {
        const updates = await tg('getUpdates', { offset, timeout: 30, allowed_updates: ['callback_query'] });
        for (const u of updates) {
          offset = u.update_id + 1;
          if (u.callback_query) await handleButton(u.callback_query).catch((e) => console.error('[kaspi]', e.message));
        }
      } catch (e) {
        console.error('[kaspi] Telegram error:', e.message);
        await new Promise((r) => setTimeout(r, 5000)); // wait and try again
      }
    }
  })();
  console.log('[kaspi] Telegram bot is running');
}

module.exports = { KASPI_PAY_MINUTES, notifyKaspiOrder, notifyCustomerPressedPaid, startKaspiBot };
