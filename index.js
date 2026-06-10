const express = require('express');
const app = express();
app.use(express.json());

// ── Tus datos de Meta ──────────────────────────
const TOKEN_META = 'EAARqFSOcSB0BRmQIkD78b3yn8Pr2k4mUc1AKxwNjTPZCLEidVI0apZC9NH7nUdHxcGDI2gpAjDk8TIUYS8ZCK7IMjDvDdQUXWmZCAZCCrZB7LeBNnsRkWMSpCLdFMrN0sowrKuZCaDnVvT9RGZA2VN4GSzq6wnwnhRcyRQuJYClYHDpGE7chIZClGP8FzEZAqMkiOlbCbmgkeesvgcb5a3jfxZBX7ZBuMAYeFUKbuNOaw8ixtb8KAuQyopfLQMjU0EKRUS9vl5yX4KBhB36ldgacMPWtBQZDZD';
const PHONE_ID   = '1067217729819531';
const VERIFICACION = 'mi_clave_secreta_123';

// ── Verificación del webhook ───────────────────
app.get('/webhook', (req, res) => {
  if (req.query['hub.verify_token'] === VERIFICACION) {
    res.send(req.query['hub.challenge']);
  } else {
    res.sendStatus(403);
  }
});

// ── Recibe mensajes entrantes ──────────────────
app.post('/webhook', async (req, res) => {
  res.sendStatus(200);
  const entry = req.body?.entry?.[0]?.changes?.[0]?.value;
  if (!entry?.messages) return;
  const msg      = entry.messages[0];
  const telefono = msg.from;
  const texto    = msg.text?.body?.toLowerCase() || '';

  let respuesta = '';
  if (texto.includes('hola'))    respuesta = '👋 ¡Hola! Bienvenido al chatbot de WVI Honduras. ¿En qué te puedo ayudar?';
  else if (texto.includes('1') || texto.includes('info'))   respuesta = 'ℹ️ World Vision Honduras trabaja en programas de desarrollo comunitario, salud y educación.';
  else if (texto.includes('2') || texto.includes('contac')) respuesta = '📞 Contáctanos: info@wvi.org | Tel: +504 2000-0000';
  else if (texto.includes('3') || texto.includes('ayuda'))  respuesta = '🆘 Para emergencias humanitarias escribe al correo: ayuda@wvi.org';
  else respuesta = '🤖 Escribe:\n1️⃣ *1* para información\n2️⃣ *2* para contacto\n3️⃣ *3* para ayuda';

  await enviarMensaje(telefono, respuesta);
});

// ── Envía mensaje de vuelta ────────────────────
async function enviarMensaje(telefono, texto) {
  await fetch(`https://graph.facebook.com/v18.0/${PHONE_ID}/messages`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${TOKEN_META}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: telefono,
      type: 'text',
      text: { body: texto }
    })
  });
}

app.listen(3000, () => console.log('🤖 Bot activo en puerto 3000'));
