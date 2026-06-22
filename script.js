// ===== Wanderly chat widget =====
// Handles opening/closing the dropdown chat panel and sends messages
// to the /api/chat endpoint (see index.js) which talks to the Gemini model.

document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.getElementById('chat-toggle');
  var closeBtn = document.getElementById('chat-close');
  var panel = document.getElementById('chat-panel');
  var form = document.getElementById('chat-form');
  var input = document.getElementById('chat-text');
  var body = document.getElementById('chat-body');
  var sendBtn = form.querySelector('button[type="submit"]');

  function openChat() {
    panel.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Tutup chat');
    input.focus();
  }

  function closeChat() {
    panel.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Buka chat');
  }

  function isOpen() {
    return panel.classList.contains('open');
  }

  toggle.addEventListener('click', function () {
    isOpen() ? closeChat() : openChat();
  });

  closeBtn.addEventListener('click', closeChat);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen()) closeChat();
  });

  // Conversation history sent to /api/chat on every request.
  // Mirrors the bubbles already shown in the markup so the model
  // sees the same context the user does. Gemini expects role
  // 'user' or 'model' -- 'model' renders as a 'bot' bubble in the UI.
  var conversation = [
    { role: 'model', text: 'Halo! Ada yang bisa kami bantu untuk rencana liburanmu?' },
    { role: 'user', text: 'Saya mau cari paket ke Bali' },
    { role: 'model', text: 'Tentu, ada paket Bali mulai dari Rp 1.500.000. Mau saya kirimkan pilihannya?' }
  ];

  function addBubble(text, who) {
    var bubble = document.createElement('div');
    bubble.className = 'bubble ' + who;
    bubble.textContent = text;
    body.appendChild(bubble);
    body.scrollTop = body.scrollHeight;
    return bubble;
  }

  function showTyping() {
    var typing = document.createElement('div');
    typing.className = 'bubble bot typing';
    typing.id = 'typing-indicator';
    typing.innerHTML = '<span></span><span></span><span></span>';
    body.appendChild(typing);
    body.scrollTop = body.scrollHeight;
  }

  function hideTyping() {
    var typing = document.getElementById('typing-indicator');
    if (typing) typing.remove();
  }

  function setBusy(isBusy) {
    input.disabled = isBusy;
    sendBtn.disabled = isBusy;
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) return;

    conversation.push({ role: 'user', text: text });
    addBubble(text, 'user');
    input.value = '';
    setBusy(true);
    showTyping();

    try {
      var res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversation: conversation })
      });

      var data = await res.json();
      hideTyping();

      if (!res.ok || data.error) {
        throw new Error(data.error || 'Permintaan gagal');
      }

      conversation.push({ role: 'model', text: data.result });
      addBubble(data.result, 'bot');
    } catch (err) {
      hideTyping();
      addBubble('Maaf, terjadi gangguan saat menghubungi asisten. Coba lagi sebentar.', 'bot');
      console.error('Chat error:', err);
    } finally {
      setBusy(false);
      input.focus();
    }
  });
});