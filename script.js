const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

form.addEventListener('submit', function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  input.value = '';

  // appendMessage('bot', 'Gemini is thinking...');

  fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      conversation: [
        { role: 'user', text: userMessage }
      ]
    })
  })
    .then(response => response.json())
    .then(data => {
      if (data.error) {
        appendMessage('bot', `Error: ${data.error}`);
      } else {
        appendMessage('bot', data.result || 'No response from AI');
      }
    })
    .catch(() => {
      appendMessage('bot', 'Cannot connect to AI server.');
    });
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}
