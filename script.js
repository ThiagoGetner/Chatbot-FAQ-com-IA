function sendMessage() {
  const input = document.getElementById("user-input");
  const message = input.value.trim();
  if (message === "") return;

  const chatBox = document.getElementById("chat-box");

  // Mostra a mensagem do usuário
  chatBox.innerHTML += `<div class="user"><strong>Você:</strong> ${message}</div>`;

  // Gera resposta "fake IA"
  let response = "Desculpe, não entendi sua pergunta.";
  if (message.toLowerCase().includes("horário")) {
    response = "Nosso horário de atendimento é das 9h às 18h.";
  } else if (message.toLowerCase().includes("contato")) {
    response = "Você pode entrar em contato pelo email suporte@empresa.com.";
  } else if (message.toLowerCase().includes("preço")) {
    response = "Nossos preços variam conforme o plano escolhido. Consulte o site!";
  }

  // Mostra a resposta
  chatBox.innerHTML += `<div class="bot"><strong>Bot:</strong> ${response}</div>`;

  // Limpa input
  input.value = "";
  chatBox.scrollTop = chatBox.scrollHeight;
}
