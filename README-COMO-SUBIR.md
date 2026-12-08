# Chatbot FAQ com IA — versão com LLM via API

Esta é a versão atualizada do seu repositório
`ThiagoGetner/Chatbot-FAQ-com-IA`, pronta para subir no lugar da
versão atual.

## Por que esta versão existe

A versão que está no GitHub hoje responde só por palavras-chave
(`horário`, `contato`, `preço`) e o `script.js` traz o comentário
“fake IA” — sem nenhuma chamada a API de LLM.

Os 4 currículos adaptados dizem “LLM via API”. Se um recrutador
abrir o link do projeto antes de você subir esta versão, vai ver
a inconsistência — principalmente na Orbitus, onde usar LLM via
API é requisito mínimo.

**Não envie os currículos com o link do projeto antes de subir
esta versão — ou tire o link das versões, se preferir não subir
agora.**

## O que mudou

- `script.js` — mantém as respostas rápidas do FAQ local e, quando
  houver LLM disponível, pergunta ao modelo com o FAQ como contexto.
  Sem chave e sem servidor, continua funcionando no modo local.
- `server.py` — servidor pequeno em FastAPI (`POST /chat`) que
  chama a API de LLM do lado do servidor, para a chave nunca ir
  para o navegador. Também é um exemplo de FastAPI no seu portfólio.
- `index.html` — mesmo layout, mais um campo opcional de chave
  (só na sua máquina, nunca vai para o repositório) e um indicador
  de modo: “IA via API” ou “FAQ local”.
- `test_server.py` — 3 testes automatizados (pytest) para o
  servidor: saúde, pergunta do FAQ e pergunta fora de escopo.
- `.env.example` / `requirements.txt` — configuração e dependências.

O modelo padrão é `gpt-4o-mini` e pode ser trocado em `.env`
(`LLM_MODEL=`). É só uma configuração — não é uma afirmação de
que você já usou esse modelo antes.

## Como subir (15–20 min)

### 1. Copiar os arquivos para o repositório

```bash
git clone https://github.com/ThiagoGetner/Chatbot-FAQ-com-IA.git
cd Chatbot-FAQ-com-IA
# copie para cá: index.html, script.js, style.css, server.py,
# requirements.txt, test_server.py e .env.example
```

### 2. Criar sua chave (só você precisa dela)

1. Crie uma chave em https://platform.openai.com/api-keys
2. Na pasta do projeto:
   ```bash
   cp .env.example .env
   ```
3. Abra o `.env` e cole a chave em `OPENAI_API_KEY=`.
   Nunca faça commit do `.env` — ele já está no `.gitignore`
   sugerido abaixo.

### 3. Rodar local e testar

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
source .venv/bin/activate
pip install -r requirements.txt
uvicorn server:app --reload
```

Depois abra `index.html` no navegador e teste:

- “Qual é o horário de atendimento?” → responde do FAQ.
- “Qual é o prazo de entrega?” → com a chave, o LLM responde
  que não sabe / que não está no FAQ; sem a chave, cai na
  resposta padrão do FAQ local. É esse segundo caso que prova
  que a chamada à API está acontecendo.

Testes automatizados:

```bash
pytest -q
```

### 4. Subir para o GitHub

```bash
git add index.html script.js style.css server.py requirements.txt test_server.py .env.example .gitignore
git commit -m "Adiciona LLM via API (FastAPI) mantendo FAQ local como fallback"
git push
```

Sugestão de `.gitignore` (crie se não existir):

```
.venv/
.env
__pycache__/
```

### 5. Só depois, enviar os currículos

Com o repositório atualizado, o que está escrito nos 4 currículos
(“LLM via API”) passa a ser verdade no código. Aí sim vale enviar
— Orbitus, Engineering Brasil, Full Stack Jr e Experian.

## Se preferir não subir agora

A alternativa honesta é tirar o link do projeto das 4 versões do
currículo e enviar só com a descrição. Me diga qual você prefere
que eu faço isso para você.

## Custo

A API da OpenAI é paga por uso. Com `gpt-4o-mini` e poucos testes,
o custo é de centavos. Não deixe a chave exposta no repositório
nem no front-end.
