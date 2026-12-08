// Chatbot FAQ com IA — Thiago Getner
// https://github.com/ThiagoGetner/Chatbot-FAQ-com-IA
//
// Como funciona:
// 1. Pergunta do FAQ conhecido -> responde na hora, do FAQ local.
// 2. Qualquer outra pergunta -> tenta o LLM via API:
//    a) primeiro o servidor local (server.py, FastAPI), onde a
//       chave fica guardada no .env e nunca vai para o navegador;
//    b) se o servidor não estiver rodando e houver uma chave
//       digitada no campo abaixo, chama a API direto do navegador;
//    c) se não houver LLM disponível, volta a resposta padrão.
// A chave digitada aqui fica só na memória da página (não é salva
// em arquivo nem enviada ao GitHub).

// ---- FAQ local: as mesmas respostas da versão original ----
const FAQ = [
  {
    palavras: ["horário", "horario", "atendimento", "abre", "fecha"],
    resposta: "Nosso horário de atendimento é das 9h às 18h.",
  },
  {
    palavras: ["contato", "email", "e-mail", "telefone", "falar"],
    resposta: "Você pode entrar em contato pelo email suporte@empresa.com.",
  },
  {
    palavras: ["preço", "preco", "valor", "plano", "custa"],
    resposta: "Nossos preços variam conforme o plano escolhido. Consulte o site!",
  },
];

const RESPOSTA_PADRAO =
  "Desculpe, não entendi sua pergunta. Posso ajudar com horário de atendimento, contato ou preços.";

function respostaLocal(pergunta) {
  const texto = pergunta.toLowerCase();
  const achado = FAQ.find((item) =>
    item.palavras.some((palavra) => texto.includes(palavra))
  );
  return achado ? achado.resposta : null;
}

// ---- LLM via API ----
// Modelo padrão: configurável em .env (servidor) ou no campo da
// página (modo direto). Troque se preferir outro modelo.
const MODELO_PADRAO = "gpt-4o-mini";

function contextoFAQ() {
  return FAQ.map((item) => `- ${item.resposta}`).join("\n");
}

// Tenta o servidor FastAPI local (recomendado: a chave não sai do servidor).
async function perguntarAoServidor(pergunta) {
  const resposta = await fetch("http://localhost:8000/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question: pergunta }),
  });
  if (!resposta.ok) throw new Error("Servidor respondeu " + resposta.status);
  const dados = await resposta.json();
  return { texto: dados.answer, fonte: dados.source };
}

// Chama a API direto do navegador (só se você digitar a chave na página).
async function perguntarDireto(pergunta, chave, modelo) {
  const resposta = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + chave,
    },
    body: JSON.stringify({
      model: modelo || MODELO_PADRAO,
      messages: [
        {
          role: "system",
          content:
            "Você é o assistente de FAQ de uma empresa. Responda em português, " +
            "usando só as informações abaixo. Se a pergunta não estiver nelas, " +
            "diga que não sabe e sugira perguntar sobre horário, contato ou preços.\n" +
            contextoFAQ(),
        },
        { role: "user", content: pergunta },
      ],
    }),
  });
  if (!resposta.ok) throw new Error("API respondeu " + resposta.status);
  const dados = await resposta.json();
  return {
    texto: dados.choices[0].message.content.trim(),
    fonte: "llm-api-direta",
  };
}

function mostrarModo(fonte) {
  const status = document.getElementById("status");
  if (!status) return;
  status.textContent =
    fonte === "faq-local"
      ? "Modo: FAQ local (sem LLM)"
      : fonte === "llm-api"
        ? "Modo: IA via API (servidor)"
        : fonte === "llm-api-direta"
          ? "Modo: IA via API (direta)"
          : "Modo: FAQ local (sem LLM)";
}

function mostrarMensagem(texto, quem) {
  const chatBox = document.getElementById("chat-box");
  const div = document.createElement("div");
  div.className = quem;
  div.innerHTML =
    quem === "user"
      ? "<strong>Você:</strong> "
      : "<strong>Bot:</strong> ";
  div.appendChild(document.createTextNode(texto));
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

async function sendMessage() {
  const input = document.getElementById("user-input");
  const pergunta = input.value.trim();
  if (pergunta === "") return;
  input.value = "";

  mostrarMensagem(pergunta, "user");

  // 1. FAQ conhecido: resposta imediata, sem gastar chamada de API.
  const local = respostaLocal(pergunta);
  if (local) {
    mostrarMensagem(local, "bot");
    mostrarModo("faq-local");
    return;
  }

  // 2. Pergunta nova: tenta o LLM via API.
  mostrarMensagem("Pensando...", "bot");
  const chave = document.getElementById("api-key")
    ? document.getElementById("api-key").value.trim()
    : "";
  const modelo = document.getElementById("model")
    ? document.getElementById("model").value.trim()
    : MODELO_PADRAO;

  try {
    let resultado;
    try {
      resultado = await perguntarAoServidor(pergunta);
    } catch (e) {
      if (!chave) throw e; // sem servidor e sem chave: cai no FAQ local
      resultado = await perguntarDireto(pergunta, chave, modelo);
    }
    // Remove o "Pensando..." e mostra a resposta real.
    const chatBox = document.getElementById("chat-box");
    chatBox.removeChild(chatBox.lastChild);
    mostrarMensagem(resultado.texto, "bot");
    mostrarModo(resultado.fonte);
  } catch (e) {
    const chatBox = document.getElementById("chat-box");
    chatBox.removeChild(chatBox.lastChild);
    mostrarMensagem(
      RESPOSTA_PADRAO +
        " (Dica: suba o servidor com `uvicorn server:app --reload` ou digite uma chave de API para ativar a IA.)",
      "bot"
    );
    mostrarModo("faq-local");
  }
}

// Enviar com Enter.
document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("user-input");
  if (input) {
    input.addEventListener("keydown", (evento) => {
      if (evento.key === "Enter") sendMessage();
    });
  }
});
