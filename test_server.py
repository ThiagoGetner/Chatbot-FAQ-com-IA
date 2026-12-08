"""Testes automatizados do servidor do Chatbot FAQ com IA.

Roda com: pytest -q
Não precisa de chave de API: os testes cobrem o caminho local.
"""

from fastapi.testclient import TestClient

from server import app

client = TestClient(app)


def test_health_responde_ok():
    resposta = client.get("/health")
    assert resposta.status_code == 200
    assert resposta.json()["status"] == "ok"


def test_pergunta_do_faq_responde_do_faq_local():
    resposta = client.post("/chat", json={"question": "Qual é o horário de atendimento?"})
    assert resposta.status_code == 200
    dados = resposta.json()
    assert dados["source"] == "faq-local"
    assert "9h às 18h" in dados["answer"]


def test_pergunta_fora_de_escopo_nao_inventa_resposta():
    resposta = client.post("/chat", json={"question": "Qual é o prazo de entrega?"})
    assert resposta.status_code == 200
    dados = resposta.json()
    # Sem chave de API configurada, cai no FAQ local com a resposta padrão.
    assert dados["answer"].startswith("Desculpe, não entendi")
