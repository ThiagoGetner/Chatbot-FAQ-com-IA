"""Chatbot FAQ com IA — servidor FastAPI (Thiago Getner).

Roda local:  uvicorn server:app --reload
Depois abra index.html e pergunte. A chave da API fica no .env,
no servidor — nunca vai para o navegador nem para o GitHub.

Sem chave configurada, o servidor responde só com o FAQ local,
então o chatbot continua funcionando para demonstração.
"""

import os

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "").strip()
LLM_MODEL = os.getenv("LLM_MODEL", "gpt-4o-mini").strip()

app = FastAPI(title="Chatbot FAQ com IA")

# Libera o front-end local (arquivo aberto no navegador / localhost).
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)

# O mesmo FAQ da versão original do projeto.
FAQ = [
    {
        "palavras": ["horário", "horario", "atendimento", "abre", "fecha"],
        "resposta": "Nosso horário de atendimento é das 9h às 18h.",
    },
    {
        "palavras": ["contato", "email", "e-mail", "telefone", "falar"],
        "resposta": "Você pode entrar em contato pelo email suporte@empresa.com.",
    },
    {
        "palavras": ["preço", "preco", "valor", "plano", "custa"],
        "resposta": "Nossos preços variam conforme o plano escolhido. Consulte o site!",
    },
]

RESPOSTA_PADRAO = (
    "Desculpe, não entendi sua pergunta. "
    "Posso ajudar com horário de atendimento, contato ou preços."
)


class Pergunta(BaseModel):
    question: str


class Resposta(BaseModel):
    answer: str
    source: str  # "faq-local" ou "llm-api"


def resposta_local(pergunta: str) -> str | None:
    texto = pergunta.lower()
    for item in FAQ:
        if any(palavra in texto for palavra in item["palavras"]):
            return item["resposta"]
    return None


def contexto_faq() -> str:
    return "\n".join(f"- {item['resposta']}" for item in FAQ)


async def perguntar_llm(pergunta: str) -> str:
    """Chama a API de LLM com o FAQ como contexto."""
    async with httpx.AsyncClient(timeout=30.0) as client:
        resposta = await client.post(
            "https://api.openai.com/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {OPENAI_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": LLM_MODEL,
                "messages": [
                    {
                        "role": "system",
                        "content": (
                            "Você é o assistente de FAQ de uma empresa. "
                            "Responda em português, usando só as "
                            "informações abaixo. Se a pergunta não estiver "
                            "nelas, diga que não sabe e sugira perguntar "
                            "sobre horário, contato ou preços.\n"
                            + contexto_faq()
                        ),
                    },
                    {"role": "user", "content": pergunta},
                ],
            },
        )
        resposta.raise_for_status()
        dados = resposta.json()
        return dados["choices"][0]["message"]["content"].strip()


@app.get("/health")
def health():
    return {"status": "ok", "llm_configurado": bool(OPENAI_API_KEY)}


@app.post("/chat", response_model=Resposta)
async def chat(pergunta: Pergunta):
    texto = pergunta.question.strip()
    if not texto:
        return Resposta(answer=RESPOSTA_PADRAO, source="faq-local")

    # Pergunta do FAQ: resposta imediata, sem gastar chamada de API.
    local = resposta_local(texto)
    if local:
        return Resposta(answer=local, source="faq-local")

    # Pergunta nova: LLM via API, se houver chave configurada.
    if OPENAI_API_KEY:
        try:
            return Resposta(
                answer=await perguntar_llm(texto), source="llm-api"
            )
        except httpx.HTTPError:
            pass  # erro na API: cai no FAQ local abaixo

    return Resposta(answer=RESPOSTA_PADRAO, source="faq-local")
